import mongoose from 'mongoose';
import { AnalyticsIntent } from '@vendora/shared';
import Order from '../models/Order';
import Product from '../models/Product';
import ProductReview from '../models/ProductReview';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function getRevenueOrderMatch(): Record<string, unknown> {
  return {
    status: { $ne: 'cancelled' },
    $or: [
      { paymentStatus: 'completed' },
      { paymentMethod: 'cod', status: 'delivered' }
    ]
  };
}

function getISTParts(now = new Date()): { year: number; month: number; day: number } {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(),
    day: ist.getUTCDate()
  };
}

function istMidnightToUTC(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS);
}

export function resolveDateRangeInIST(
  dateRange: AnalyticsIntent['dateRange'],
  now = new Date()
): { start: Date; end: Date; label: string } {
  const { year, month, day } = getISTParts(now);
  const todayStart = istMidnightToUTC(year, month, day);
  const todayEnd = new Date(todayStart.getTime() + ONE_DAY_MS - 1);

  if (typeof dateRange === 'object') {
    const [fy, fm, fd] = dateRange.from.split('-').map(Number);
    const [ty, tm, td] = dateRange.to.split('-').map(Number);
    const start = istMidnightToUTC(fy, fm - 1, fd);
    const end = new Date(istMidnightToUTC(ty, tm - 1, td).getTime() + ONE_DAY_MS - 1);
    const diffDays = (end.getTime() - start.getTime()) / ONE_DAY_MS;
    if (diffDays < 0 || diffDays > 366) {
      throw new Error('Date range must be between 1 day and 1 year');
    }
    return { start, end, label: `${dateRange.from} to ${dateRange.to}` };
  }

  switch (dateRange) {
    case 'today':
      return { start: todayStart, end: todayEnd, label: 'today' };
    case 'yesterday': {
      const start = new Date(todayStart.getTime() - ONE_DAY_MS);
      const end = new Date(todayStart.getTime() - 1);
      return { start, end, label: 'yesterday' };
    }
    case 'last_7_days':
      return {
        start: new Date(todayStart.getTime() - 6 * ONE_DAY_MS),
        end: todayEnd,
        label: 'last 7 days'
      };
    case 'last_30_days':
      return {
        start: new Date(todayStart.getTime() - 29 * ONE_DAY_MS),
        end: todayEnd,
        label: 'last 30 days'
      };
    case 'this_month':
      return {
        start: istMidnightToUTC(year, month, 1),
        end: todayEnd,
        label: 'this month'
      };
    case 'last_month': {
      const start = istMidnightToUTC(year, month - 1, 1);
      const end = new Date(istMidnightToUTC(year, month, 1).getTime() - 1);
      return { start, end, label: 'last month' };
    }
    case 'this_year':
      return {
        start: istMidnightToUTC(year, 0, 1),
        end: todayEnd,
        label: 'this year'
      };
  }
}

export async function getVendorOrders(vendorId: string) {
  const vendorObjId = new mongoose.Types.ObjectId(vendorId);
  const vendorProducts = await Product.find({ vendor: vendorObjId }).select('_id').lean();
  const productIds = vendorProducts.map((p) => p._id);
  if (productIds.length === 0) return [];

  const orders = await Order.find({ 'items.product': { $in: productIds } })
    .sort({ createdAt: -1 })
    .populate('items.product', 'name price vendor')
    .lean();

  const productIdSet = new Set(productIds.map((id) => String(id)));

  return orders.map((order) => {
    const vendorItems = order.items.filter((item) => {
      const prodId =
        item.product && typeof item.product === 'object' && '_id' in item.product
          ? String((item.product as { _id: unknown })._id)
          : String(item.product);
      return productIdSet.has(prodId);
    });
    const vendorSubtotal = vendorItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return {
      ...order,
      items: vendorItems,
      totalAmount: vendorSubtotal
    };
  });
}

export interface AnalyticsExecutionResult {
  interpretedAs: string;
  result: {
    columns: string[];
    rows: Array<Record<string, string | number>>;
  };
  chartHint: 'bar' | 'line' | 'none';
  rawRows: Array<Record<string, string | number>>;
}

export async function executeVendorAnalyticsIntent(
  vendorId: string,
  intent: AnalyticsIntent
): Promise<AnalyticsExecutionResult> {
  const vendorObjId = new mongoose.Types.ObjectId(vendorId);
  const { start, end, label: dateLabel } = resolveDateRangeInIST(intent.dateRange);

  let resolvedProductId: mongoose.Types.ObjectId | undefined;
  let resolvedProductLabel: string | undefined;

  if (intent.filters?.productId && mongoose.isValidObjectId(intent.filters.productId)) {
    const owned = await Product.findOne({
      _id: intent.filters.productId,
      vendor: vendorObjId
    })
      .select('_id name')
      .lean();
    if (owned) {
      resolvedProductId = owned._id as mongoose.Types.ObjectId;
      resolvedProductLabel = owned.name;
    }
  } else if (intent.filters?.productName) {
    const escaped = intent.filters.productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const owned = await Product.findOne({
      vendor: vendorObjId,
      name: { $regex: escaped, $options: 'i' }
    })
      .select('_id name')
      .lean();
    if (owned) {
      resolvedProductId = owned._id as mongoose.Types.ObjectId;
      resolvedProductLabel = owned.name;
    }
  }

  const metricLabels: Record<AnalyticsIntent['metric'], string> = {
    revenue: 'Revenue (INR)',
    order_count: 'Orders',
    units_sold: 'Units Sold',
    average_order_value: 'Avg Order Value (INR)',
    average_rating: 'Average Rating',
    review_count: 'Reviews'
  };

  const interpretedParts = [
    `${metricLabels[intent.metric]}`,
    intent.groupBy !== 'none' ? `grouped by ${intent.groupBy}` : 'overall',
    `for ${dateLabel}`,
    intent.filters?.orderStatus ? `with status ${intent.filters.orderStatus}` : '',
    resolvedProductLabel ? `for product "${resolvedProductLabel}"` : ''
  ].filter(Boolean);

  const interpretedAs = interpretedParts.join(' ');

  if (intent.metric === 'average_rating' || intent.metric === 'review_count') {
    const reviewMatch: Record<string, unknown> = {
      'productDoc.vendor': vendorObjId,
      createdAt: { $gte: start, $lte: end }
    };
    if (resolvedProductId) {
      reviewMatch.product = resolvedProductId;
    }

    const groupKey =
      intent.groupBy === 'product'
        ? '$productDoc.name'
        : intent.groupBy === 'category'
          ? '$productDoc.category'
          : null;

    const rows = await ProductReview.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productDoc'
        }
      },
      { $unwind: '$productDoc' },
      { $match: reviewMatch },
      {
        $group: {
          _id: groupKey,
          value:
            intent.metric === 'average_rating'
              ? { $avg: '$rating' }
              : { $sum: 1 }
        }
      },
      { $sort: { value: intent.sort === 'asc' ? 1 : -1 } },
      { $limit: intent.limit }
    ]).option({ maxTimeMS: 5000 });

    const formatted = rows.map((r) => ({
      ...(groupKey ? { [intent.groupBy]: String(r._id || 'Unknown') } : { scope: 'Shop' }),
      [metricLabels[intent.metric]]:
        intent.metric === 'average_rating' ? Number(Number(r.value).toFixed(2)) : Number(r.value)
    }));

    return {
      interpretedAs,
      result: {
        columns: [
          groupKey ? intent.groupBy : 'scope',
          metricLabels[intent.metric]
        ],
        rows: formatted
      },
      chartHint: groupKey && formatted.length > 0 ? 'bar' : 'none',
      rawRows: formatted
    };
  }

  // Order-based metrics (revenue, order_count, units_sold, average_order_value)
  const orderMatch: Record<string, unknown> = {
    orderDate: { $gte: start, $lte: end }
  };
  if (intent.metric === 'revenue' || intent.metric === 'average_order_value') {
    Object.assign(orderMatch, getRevenueOrderMatch());
  }
  if (intent.filters?.orderStatus) {
    orderMatch.status = intent.filters.orderStatus;
  }

  const itemMatch: Record<string, unknown> = {
    'productDoc.vendor': vendorObjId
  };
  if (resolvedProductId) {
    itemMatch['items.product'] = resolvedProductId;
  }

  let groupIdExpr: unknown = null;
  if (intent.groupBy === 'product') groupIdExpr = '$productDoc.name';
  else if (intent.groupBy === 'category') groupIdExpr = '$productDoc.category';
  else if (intent.groupBy === 'order_status') groupIdExpr = '$status';
  else if (intent.groupBy === 'day') {
    groupIdExpr = {
      $dateToString: { format: '%Y-%m-%d', date: '$orderDate', timezone: 'Asia/Kolkata' }
    };
  } else if (intent.groupBy === 'week') {
    groupIdExpr = {
      $dateToString: { format: '%G-W%V', date: '$orderDate', timezone: 'Asia/Kolkata' }
    };
  } else if (intent.groupBy === 'month') {
    groupIdExpr = {
      $dateToString: { format: '%Y-%m', date: '$orderDate', timezone: 'Asia/Kolkata' }
    };
  }

  const aggRows = await Order.aggregate([
    { $match: orderMatch },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.product',
        foreignField: '_id',
        as: 'productDoc'
      }
    },
    { $unwind: '$productDoc' },
    { $match: itemMatch },
    {
      $group: {
        _id: groupIdExpr,
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        units_sold: { $sum: '$items.quantity' },
        orderIds: { $addToSet: '$_id' }
      }
    },
    {
      $project: {
        _id: 1,
        revenue: 1,
        units_sold: 1,
        order_count: { $size: '$orderIds' },
        average_order_value: {
          $cond: [
            { $gt: [{ $size: '$orderIds' }, 0] },
            { $divide: ['$revenue', { $size: '$orderIds' }] },
            0
          ]
        }
      }
    },
    {
      $sort:
        intent.groupBy === 'day' || intent.groupBy === 'week' || intent.groupBy === 'month'
          ? { _id: 1 }
          : { [intent.metric]: intent.sort === 'asc' ? 1 : -1 }
    },
    { $limit: intent.limit }
  ]).option({ maxTimeMS: 5000 });

  const dimCol = intent.groupBy === 'none' ? 'scope' : intent.groupBy;
  const valCol = metricLabels[intent.metric];

  const formatted = aggRows.map((r) => {
    const rawVal = Number(r[intent.metric] || 0);
    const rounded =
      intent.metric === 'revenue' || intent.metric === 'average_order_value'
        ? Number(rawVal.toFixed(2))
        : rawVal;
    return {
      [dimCol]: intent.groupBy === 'none' ? 'Total' : String(r._id || 'Unknown'),
      [valCol]: rounded
    };
  });

  let chartHint: 'bar' | 'line' | 'none' = 'none';
  if (formatted.length > 0 && intent.groupBy !== 'none') {
    chartHint =
      intent.groupBy === 'day' || intent.groupBy === 'week' || intent.groupBy === 'month'
        ? 'line'
        : 'bar';
  }

  return {
    interpretedAs,
    result: {
      columns: [dimCol, valCol],
      rows: formatted
    },
    chartHint,
    rawRows: formatted
  };
}

