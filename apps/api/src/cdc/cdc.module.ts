import { Module } from '@nestjs/common';
import { CdcController } from './cdc.controller.js';
import { CdcService } from './cdc.service.js';

/**
 * CdcModule - Sprint 2
 * Owner: Louay - T-024 (US-050 Creation du CDC)
 * Used by: Shamseddine (T-025), Yassine (T-026), Mohamed Ali (T-027).
 */
@Module({
  controllers: [CdcController],
  providers: [CdcService],
  exports: [CdcService],
})
export class CdcModule {}