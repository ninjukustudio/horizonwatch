import { handleHealthRequest, type ApiRequest, type ApiResponse } from './_lib/rpgHandler.ts';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  handleHealthRequest(req, res);
}
