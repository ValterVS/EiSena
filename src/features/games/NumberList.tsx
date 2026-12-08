import { numberLabel } from "../../domain/lottery";

export default function NumberList({
  numbers,
}: {
  numbers: readonly number[];
}) {
  return (
    <ul className="number-list" aria-label="Dezenas da combinação">
      {numbers.map((number) => (
        <li key={number}>{numberLabel(number)}</li>
      ))}
    </ul>
  );
}
