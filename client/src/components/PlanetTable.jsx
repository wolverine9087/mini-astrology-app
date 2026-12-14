export default function PlanetTable({ output }) {
  const planets = Object.entries(output || {}).filter(
    ([key, value]) => key !== "Ascendant" && value && typeof value === "object"
  );

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Planet</th>
            <th>Zodiac sign</th>
            <th>House</th>
            <th>Nakshatra</th>
            <th>Degree</th>
          </tr>
        </thead>
        <tbody>
          {output?.Ascendant && (
            <tr className="asc-row">
              <td>Ascendant</td>
              <td>{output.Ascendant.zodiac_sign_name || "\u2014"}</td>
              <td>{output.Ascendant.house_number ?? "\u2014"}</td>
              <td>{output.Ascendant.nakshatra_name || "\u2014"}</td>
              <td>{Number(output.Ascendant.normDegree || 0).toFixed(2)}{"\u00b0"}</td>
            </tr>
          )}
          {planets.map(([name, planet]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{planet.zodiac_sign_name || "\u2014"}</td>
              <td>{planet.house_number ?? "\u2014"}</td>
              <td>{planet.nakshatra_name || "\u2014"}</td>
              <td>{Number(planet.normDegree || 0).toFixed(2)}{"\u00b0"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
