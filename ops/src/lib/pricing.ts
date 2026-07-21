import { prisma } from "./db";

export type ResolvedPrice = {
  unitPrice: number;
  deliveryFee: number;
  basePrice: number;
  ruleType: string;
  snapshot: string;
};

export async function getBasePrice(productId: string, asOf = new Date()) {
  const row = await prisma.basePrice.findFirst({
    where: { productId, effectiveOn: { lte: asOf } },
    orderBy: { effectiveOn: "desc" },
  });
  return row?.pricePerUnit ?? 0;
}

export async function resolvePrice(
  productId: string,
  customerId: string,
  asOf = new Date(),
): Promise<ResolvedPrice> {
  const basePrice = await getBasePrice(productId, asOf);

  const customerRule = await prisma.priceRule.findFirst({
    where: {
      productId,
      customerId,
      active: true,
      effectiveFrom: { lte: asOf },
      OR: [{ effectiveTo: null }, { effectiveTo: { gte: asOf } }],
    },
    orderBy: { effectiveFrom: "desc" },
  });

  const generalRule = customerRule
    ? null
    : await prisma.priceRule.findFirst({
        where: {
          productId,
          customerId: null,
          active: true,
          effectiveFrom: { lte: asOf },
          OR: [{ effectiveTo: null }, { effectiveTo: { gte: asOf } }],
        },
        orderBy: { effectiveFrom: "desc" },
      });

  const rule = customerRule ?? generalRule;

  let unitPrice = basePrice;
  let deliveryFee = 0;
  let ruleType = "BASE";

  if (rule) {
    deliveryFee = rule.deliveryFee;
    ruleType = rule.ruleType;
    if (rule.ruleType === "FIXED" && rule.fixedPrice != null) {
      unitPrice = rule.fixedPrice;
    } else {
      unitPrice = basePrice + rule.markup;
    }
  }

  const snapshot = JSON.stringify({
    asOf: asOf.toISOString(),
    basePrice,
    unitPrice,
    deliveryFee,
    ruleType,
    ruleId: rule?.id ?? null,
  });

  return { unitPrice, deliveryFee, basePrice, ruleType, snapshot };
}

export async function priceSheet(asOf = new Date()) {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return Promise.all(
    products.map(async (p) => ({
      ...p,
      basePrice: await getBasePrice(p.id, asOf),
    })),
  );
}
