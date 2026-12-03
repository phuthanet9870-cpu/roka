import Packet from '../packet';

import { Packets } from '@kaetram/common/network';

import type { CharacterSummary } from '../../util/characters';

export interface CharactersPacketData {
    characters: CharacterSummary[];
    max: number;
    error?: string; // Reason the last create/select request failed (the list is still sent).
}

export type CharactersPacketCallback = (data: CharactersPacketData) => void;

// Sent after the account is authenticated and after every create/select request.
export default class CharactersPacket extends Packet {
    public constructor(data: CharactersPacketData) {
        super(Packets.Characters, undefined, data);
    }
}
