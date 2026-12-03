import type Quest from '../quest';

// ROKA D018: no quests. Registry intentionally empty; quests.ts and the packet layer remain until P0-03b removes them.
let QuestIndex: { [key: string]: new (key: string) => Quest } = {};

export default QuestIndex;
