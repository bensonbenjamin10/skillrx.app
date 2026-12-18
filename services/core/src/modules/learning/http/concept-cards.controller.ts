import { Controller, Delete, HttpCode, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { routes, type ConceptCardMade } from '@skillrx/contracts';
import { parseParams } from '../../../platform/contract';
import { AuthGuard, CurrentDoctor } from '../../identity';
import { ConceptCardsService } from '../service/concept-cards.service';

const r = routes.concepts;

/** Save as card and Undo on a concept's peek (R1-20b). Free: the meter is never asked. */
@Controller()
@UseGuards(AuthGuard)
export class ConceptCardsController {
  constructor(@Inject(ConceptCardsService) private readonly cards: ConceptCardsService) {}

  @Post(r.saveCard.path)
  @HttpCode(200)
  async save(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<ConceptCardMade> {
    return r.saveCard.response.parse(await this.cards.save(doctorId, parseParams(r.saveCard.params, params).slug));
  }

  /** 204 with no body. */
  @Delete(r.undoCard.path)
  @HttpCode(204)
  async undo(@CurrentDoctor() doctorId: string, @Param() params: unknown): Promise<void> {
    await this.cards.undo(doctorId, parseParams(r.undoCard.params, params).id);
  }
}
