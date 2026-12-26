import kit from './kit.module.css';

interface Props {
  options: ReadonlyArray<{ key: string; text: string }>;
  right: string;
  /** What was picked; null: nothing yet. */
  picked: string | null;
  /** Four short answers stand two by two. */
  short?: boolean;
  onPick: (key: string) => void;
}

/** A question's options: tap one, and the right one and the pick are marked. One try, as in the app. */
export function AnswerOptions({ options, right, picked, short = false, onPick }: Props) {
  const look = (key: string) => (picked === null ? kit.option : key === right ? kit.right : key === picked ? kit.wrong : kit.option);
  const tag = (key: string) => (key === right ? (picked === right ? 'Right' : 'Answer') : 'Your pick');
  return (
    <div className={short ? kit.optionsTwo : kit.options}>
      {options.map((o) => (
        <button key={o.key} type="button" className={look(o.key)} disabled={picked !== null} onClick={() => onPick(o.key)}>
          <span className={kit.key}>{o.key}</span>
          <span>{o.text}</span>
          {picked !== null && (o.key === right || o.key === picked) && <span className={kit.tag}>{tag(o.key)}</span>}
        </button>
      ))}
    </div>
  );
}
