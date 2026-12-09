import { numberLabel } from "../../domain/lottery";

export default function NumberList({
  numbers,
  matches = [],
  label = "Dezenas da combinação",
}: {
  numbers: readonly number[];
  matches?: readonly number[];
  label?: string;
}) {
  return (
    <ul className="number-list" aria-label={label}>
      {numbers.map((number) => {
        const matched = matches.includes(number);
        return (
          <li key={number} className={matched ? "matched-number" : undefined}>
            {numberLabel(number)}
            {matched && (
              <>
                <span aria-hidden="true">✓</span>
                <span className="visually-hidden"> coincidente</span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
