import { IsNumber, IsString, IsOptional, IsArray, ValidateNested, IsEmail } from 'class-validator';
import { Type } from 'class-transformer';

export class WooBillingDto {
  @IsOptional()
  @IsString()
  first_name?: string;

  @IsOptional()
  @IsString()
  last_name?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address_1?: string;

  @IsOptional()
  @IsString()
  address_2?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  postcode?: string;

  @IsOptional()
  @IsString()
  country?: string;
}

export class WooLineItemDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  product_id?: number;

  @IsOptional()
  @IsNumber()
  variation_id?: number;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  price?: string;

  @IsOptional()
  @IsArray()
  meta_data?: WooMetaDataDto[];
}

export class WooMetaDataDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  key?: string;

  @IsOptional()
  value?: any;
}

export class WooCommerceOrderDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  date_created?: string;

  @IsOptional()
  @IsString()
  date_modified?: string;

  @IsOptional()
  @IsString()
  total?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => WooBillingDto)
  billing?: WooBillingDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WooLineItemDto)
  line_items?: WooLineItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WooMetaDataDto)
  meta_data?: WooMetaDataDto[];

  @IsOptional()
  @IsString()
  customer_note?: string;
}

