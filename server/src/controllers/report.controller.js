
import {
  createReport,
  findReportForUser,
  findReportsForUser
} from "../repositories/report.repository.js";

import { generateAstrologyReport } from "../services/astrology.js";

export async function generateReport(req, res, next) {
  try {
    const {
      fullName,
      birthDate,
      birthTime,
      placeOfBirth
    } = req.body || {};

    if (
      ![fullName, birthDate, birthTime, placeOfBirth].every(
        value => typeof value === "string" && value.trim()
      )
    ) {
      return res.status(400).json({
        message: "Please provide your full name, date, time and place of birth."
      });
    }

    const dateParts = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    const parsedDate = dateParts
      ? new Date(`${birthDate}T00:00:00.000Z`)
      : null;

    const validDate = parsedDate &&
      !Number.isNaN(parsedDate.valueOf()) &&
      parsedDate.toISOString().slice(0, 10) === birthDate;

    if (
      !validDate ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime)
    ) {
      return res.status(400).json({
        message: "Please enter a valid birth date and time."
      });
    }

    const { data, location, timezone } =
      await generateAstrologyReport({
        birthDate,
        birthTime,
        placeOfBirth
      });

    const report = await createReport({
      user: req.userId,
      fullName: fullName.trim(),
      birthDate,
      birthTime,
      placeOfBirth: placeOfBirth.trim(),
      timezone: `${timezone >= 0 ? "+" : ""}${timezone}`,
      apiResponse: data.output
    });

    res.status(201).json({
      report: {
        ...report,
        location
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function listReports(req, res, next) {
  try {
    const reports = await findReportsForUser(req.userId);

    res.json({ reports });
  } catch (err) {
    next(err);
  }
}

export async function getReport(req, res, next) {
  try {
    if (!/^[1-9]\d*$/.test(req.params.id)) {
      return res.status(404).json({
        message: "Report not found."
      });
    }

    const report = await findReportForUser(
      req.params.id,
      req.userId
    );

    if (!report) {
      return res.status(404).json({
        message: "Report not found."
      });
    }

    res.json({ report });
  } catch (err) {
    next(err);
  }
}
