import { SearchService } from '../services/search.service.js';
import { sendSuccess } from '../utils/response.js';

export class SearchController {
  static async globalSearch(req, res, next) {
    try {
      const { q } = req.query;
      const results = await SearchService.globalSearch(q);
      return sendSuccess(res, results);
    } catch (error) {
      next(error);
    }
  }
}
