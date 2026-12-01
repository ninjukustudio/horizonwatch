import { handleRpgTurnRequest, type ApiRequest, type ApiResponse } from '../_lib/rpgHandler.ts';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleRpgTurnRequest(req, res);
}
