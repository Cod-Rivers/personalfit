import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nativeLogEvent } from './nativeBridge';
import { trackSignUp } from './analytics';

vi.mock('./nativeBridge', () => ({ nativeLogEvent: vi.fn() }));

describe('trackSignUp', () => {
    beforeEach(() => vi.mocked(nativeLogEvent).mockReset());

    // O Google Ads importa a conversão pelo nome do evento: o personal precisa
    // de um evento próprio, além do sign_up do funil do Firebase.
    it('personal: sign_up + personal_sign_up', () => {
        trackSignUp('personal');
        expect(vi.mocked(nativeLogEvent).mock.calls).toEqual([
            ['sign_up', { method: 'personal' }],
            ['personal_sign_up'],
        ]);
    });

    it('aluno: só sign_up', () => {
        trackSignUp('student');
        expect(vi.mocked(nativeLogEvent).mock.calls).toEqual([['sign_up', { method: 'student' }]]);
    });
});
