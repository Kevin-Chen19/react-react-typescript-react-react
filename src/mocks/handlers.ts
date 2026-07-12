import { delay, http, HttpResponse } from 'msw';
import { can, type Permission, type Role } from '@/entities/auth/model/auth';
import {
  auditLogs,
  demoAccounts,
  devices,
  logisticsTasks,
  products,
  transactions,
  users,
} from '@/mocks/data';
import { useMockScenario } from '@/mocks/scenario';

const API = '/api/v1';
const requestId = () => `req_${Math.random().toString(36).slice(2, 10)}`;

function error(status: number, code: string, message: string) {
  return HttpResponse.json({ code, message, requestId: requestId() }, { status });
}

async function simulate() {
  const scenario = useMockScenario.getState().scenario;
  if (scenario === 'slow') await delay(1500);
  if (scenario === 'normal') await delay(180);
  if (scenario === 'offline')
    return error(503, 'SERVICE_OFFLINE', '模拟服务当前离线，请切换场景后重试。');
  if (scenario === 'random-failure' && Math.random() < 0.35) {
    return error(500, 'RANDOM_FAILURE', '模拟服务随机失败，本次操作未完成。');
  }
  return null;
}

function roleFromRequest(request: Request): Role | undefined {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  const role = token?.split(':')[1];
  return role === 'admin' || role === 'operations' || role === 'finance' || role === 'maintenance'
    ? role
    : undefined;
}

function authorize(request: Request, permission: Permission) {
  const role = roleFromRequest(request);
  return can(role, permission) ? null : error(403, 'FORBIDDEN', '当前角色没有执行此操作的权限。');
}

function list<T>(items: T[], url: URL) {
  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1));
  const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 8));
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    pagination: {
      page,
      pageSize,
      total: items.length,
      totalPages: Math.ceil(items.length / pageSize),
    },
  };
}

export const handlers = [
  http.all(`${API}/*`, async () => {
    const result = await simulate();
    return result ?? undefined;
  }),
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const account = body.email ? demoAccounts[body.email] : undefined;
    if (!account || account.password !== body.password)
      return error(401, 'INVALID_CREDENTIALS', '邮箱或密码不正确。');
    return HttpResponse.json({
      token: `demo:${account.role}:${body.email}`,
      user: { id: `U-${account.role}`, name: account.name, email: body.email, role: account.role },
    });
  }),
  http.get(`${API}/dashboard/summary`, ({ request }) => {
    const denied = authorize(request, 'dashboard:view');
    if (denied) return denied;
    const successful = transactions.filter((item) => item.status === 'success');
    return HttpResponse.json({
      salesToday: successful.reduce((sum, item) => sum + item.amount, 0) + 126420,
      orderCount: successful.length + 1842,
      onlineDevices: devices.filter((item) => item.status === 'online').length,
      offlineDevices: devices.filter((item) => item.status === 'offline').length,
      maintenanceDevices: devices.filter((item) => item.status === 'maintenance').length,
      totalDevices: devices.length,
      lowStockProducts: products.filter((item) => item.stock / item.maxStock < 0.2).length,
      pendingTasks: logisticsTasks.filter((item) => item.status !== 'completed').length,
      salesTrend: [72, 84, 78, 96, 108, 124, 116],
    });
  }),
  http.get(`${API}/devices`, ({ request }) => {
    const denied = authorize(request, 'devices:view');
    if (denied) return denied;
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') ?? '').toLowerCase();
    const status = url.searchParams.get('status');
    const filtered = devices.filter(
      (d) =>
        (!query || `${d.id}${d.name}${d.location}`.toLowerCase().includes(query)) &&
        (!status || status === 'all' || d.status === status),
    );
    return HttpResponse.json(list(filtered, url));
  }),
  http.post(`${API}/devices`, async ({ request }) => {
    const denied = authorize(request, 'devices:manage');
    if (denied) return denied;
    const body = (await request.json()) as { name: string; location: string; region: string };
    const device = {
      ...body,
      id: `VM-NEW-${String(devices.length + 1).padStart(3, '0')}`,
      status: 'online' as const,
      stockLevel: 100,
      lastHeartbeat: new Date().toISOString(),
    };
    devices.unshift(device);
    return HttpResponse.json(device, { status: 201 });
  }),
  http.post(`${API}/devices/:id/reboot`, ({ request, params }) => {
    const denied = authorize(request, 'devices:operate');
    if (denied) return denied;
    const device = devices.find((d) => d.id === params.id);
    if (!device) return error(404, 'NOT_FOUND', '未找到该设备。');
    device.status = 'online';
    device.lastHeartbeat = new Date().toISOString();
    return HttpResponse.json(device);
  }),
  http.get(`${API}/products`, ({ request }) => {
    const denied = authorize(request, 'products:view');
    if (denied) return denied;
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') ?? '').toLowerCase();
    const lowStock = url.searchParams.get('lowStock') === 'true';
    const filtered = products.filter(
      (p) =>
        (!query || `${p.sku}${p.name}`.toLowerCase().includes(query)) &&
        (!lowStock || p.stock / p.maxStock < 0.2),
    );
    return HttpResponse.json(list(filtered, url));
  }),
  http.patch(`${API}/products/:sku`, async ({ request, params }) => {
    const denied = authorize(request, 'products:manage');
    if (denied) return denied;
    const product = products.find((p) => p.sku === params.sku);
    if (!product) return error(404, 'NOT_FOUND', '未找到该商品。');
    const body = (await request.json()) as { price: number; stock: number };
    Object.assign(product, body);
    return HttpResponse.json(product);
  }),
  http.get(`${API}/transactions`, ({ request }) => {
    const denied = authorize(request, 'sales:view');
    if (denied) return denied;
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    return HttpResponse.json(
      list(
        transactions.filter((t) => !status || status === 'all' || t.status === status),
        url,
      ),
    );
  }),
  http.get(`${API}/logistics/tasks`, ({ request }) => {
    const denied = authorize(request, 'logistics:view');
    if (denied) return denied;
    return HttpResponse.json({ items: logisticsTasks });
  }),
  http.post(`${API}/logistics/tasks`, async ({ request }) => {
    const denied = authorize(request, 'logistics:manage');
    if (denied) return denied;
    const body = (await request.json()) as {
      deviceId: string;
      detail: string;
      urgency: 'emergency' | 'maintenance' | 'normal';
    };
    const device = devices.find((d) => d.id === body.deviceId);
    if (!device) return error(400, 'INVALID_DEVICE', '所选设备不存在。');
    const task = {
      ...body,
      id: `TASK-${9000 + logisticsTasks.length}`,
      deviceName: device.name,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    logisticsTasks.unshift(task);
    return HttpResponse.json(task, { status: 201 });
  }),
  http.patch(`${API}/logistics/tasks/:id`, async ({ request, params }) => {
    const denied = authorize(request, 'logistics:manage');
    if (denied) return denied;
    const task = logisticsTasks.find((t) => t.id === params.id);
    if (!task) return error(404, 'NOT_FOUND', '未找到该任务。');
    const body = (await request.json()) as {
      status: 'pending' | 'assigned' | 'completed';
      assignee?: string;
    };
    Object.assign(task, body);
    if (body.status === 'completed') {
      const device = devices.find((d) => d.id === task.deviceId);
      if (device) device.stockLevel = 100;
    }
    return HttpResponse.json(task);
  }),
  http.get(`${API}/users`, ({ request }) => {
    const denied = authorize(request, 'access:view');
    if (denied) return denied;
    return HttpResponse.json({ items: users });
  }),
  http.get(`${API}/audit-logs`, ({ request }) => {
    const denied = authorize(request, 'access:view');
    if (denied) return denied;
    return HttpResponse.json({ items: auditLogs });
  }),
];
