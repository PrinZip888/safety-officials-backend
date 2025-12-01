import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { WooCommerceWebhookService } from './woocommerce-webhook.service';
import { WooCommerceOrderDto } from './dto/woocommerce-order.dto';

@Controller('webhooks/woocommerce')
export class WooCommerceWebhookController {
  private readonly logger = new Logger(WooCommerceWebhookController.name);

  constructor(
    private readonly wooCommerceWebhookService: WooCommerceWebhookService,
  ) {}

  @Post('order-completed')
  @HttpCode(HttpStatus.OK)
  async handleOrderCompleted(
    @Body() payload: WooCommerceOrderDto,
    @Headers('x-wc-webhook-signature') signature?: string,
    @Headers('x-wc-webhook-source') source?: string,
    @Headers('x-wc-webhook-topic') topic?: string,
  ): Promise<{ success: boolean }> {
    this.logger.log(`Received WooCommerce webhook: topic=${topic}, source=${source}`);

    // TODO: Validate webhook signature for security
    // For now, just log the signature if present
    if (signature) {
      this.logger.log(`Webhook signature present: ${signature.slice(0, 20)}...`);
      // TODO: Implement signature verification
      // const isValid = this.verifySignature(payload, signature);
      // if (!isValid) {
      //   throw new UnauthorizedException('Invalid webhook signature');
      // }
    }

    try {
      const result = await this.wooCommerceWebhookService.handleOrderCompleted(payload);

      this.logger.log(
        `Order processed successfully: orderId=${result.orderId}, companyId=${result.companyId}`,
      );

      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to process order: ${error.message}`, error.stack);
      throw error;
    }
  }

  // TODO: Add signature verification method
  // private verifySignature(payload: any, signature: string): boolean {
  //   const secret = process.env.WOOCOMMERCE_WEBHOOK_SECRET;
  //   if (!secret) return true; // Skip verification if no secret configured
  //
  //   const crypto = require('crypto');
  //   const expectedSignature = crypto
  //     .createHmac('sha256', secret)
  //     .update(JSON.stringify(payload))
  //     .digest('base64');
  //
  //   return signature === expectedSignature;
  // }
}

