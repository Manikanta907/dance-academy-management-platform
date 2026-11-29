import { PaymentService } from '../services/payment.service.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { generatePaymentReceiptPDF } from '../utils/pdfGenerator.js';

export class PaymentController {
  static async getAll(req, res, next) {
    try {
      const { studentId, courseId, status, paymentMethod, search, page, limit } = req.query;
      const result = await PaymentService.getAll({
        studentId,
        courseId,
        status,
        paymentMethod,
        search,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 10,
      });
      return sendSuccess(res, result.payments, undefined, 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const payment = await PaymentService.getById(req.params.id);
      return sendSuccess(res, payment);
    } catch (error) {
      return sendError(res, error.message || 'Payment not found.', 404);
    }
  }

  static async create(req, res, next) {
    try {
      const payment = await PaymentService.create(req.body);
      return sendSuccess(res, payment, 'Payment recorded successfully.', 201);
    } catch (error) {
      return sendError(res, error.message || 'Failed to record payment.', 400);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { status, notes, transactionRef } = req.body;
      const payment = await PaymentService.updateStatus(req.params.id, status, notes, transactionRef);
      return sendSuccess(res, payment, 'Payment status updated.');
    } catch (error) {
      return sendError(res, error.message || 'Failed to update payment status.', 400);
    }
  }

  static async downloadReceipt(req, res, next) {
    try {
      const payment = await PaymentService.getById(req.params.id);
      return generatePaymentReceiptPDF(payment, res);
    } catch (error) {
      return sendError(res, error.message || 'Failed to generate receipt PDF.', 400);
    }
  }
}
