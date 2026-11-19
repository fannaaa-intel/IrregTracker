import type { LocalDate } from '@/lib/date';

import type { TagReason } from '../../cycles/tags';
import type { CheckIn } from '../logic';
import { PeriodEndCard } from './PeriodEndCard';
import { UnusualCycleCard } from './UnusualCycleCard';

type Props = {
  checkIn: CheckIn;
  onLogToday: () => void;
  /** Stores the answer so the question doesn't come back. */
  onAnswer: (id: string) => void;
  onTag: (cycleStart: LocalDate, reason: TagReason) => void;
};

/** Home: whichever check-in question applies today (features/checkins/logic.ts pickCheckIn). */
export function CheckInCard({ checkIn, onLogToday, onAnswer, onTag }: Props) {
  if (checkIn.kind === 'period-end') {
    return (
      <PeriodEndCard
        question={checkIn.question}
        onStillGoing={onLogToday}
        onEnded={() => onAnswer(checkIn.question.id)}
      />
    );
  }
  const { question } = checkIn;
  return (
    <UnusualCycleCard
      question={question}
      onTag={(reason) => onTag(question.cycleStart, reason)}
      onNormal={() => onAnswer(question.id)}
    />
  );
}
