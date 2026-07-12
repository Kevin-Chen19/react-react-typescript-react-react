# Smart Vending 企业级 React 改造实施计划

设计依据：`docs/superpowers/specs/2026-07-12-smart-vending-enterprise-react-design.md`

## 阶段 1：工程基础

1. 创建 Vite + React 19 + TypeScript 严格模式配置。
2. 配置路径别名、Tailwind CSS、ESLint、Prettier、Vitest 和 Playwright。
3. 建立 `app/pages/widgets/features/entities/shared/mocks` 分层目录。
4. 添加环境变量 Schema、统一脚本、`.editorconfig` 和 Git 忽略规则。

验收：依赖安装完成，类型检查、lint、测试和生产构建脚本可执行。

## 阶段 2：共享基础设施

1. 建立颜色、排版、间距、阴影和动效令牌。
2. 实现 Button、Input、Select、Badge、Card、Dialog、Toast、Skeleton、EmptyState 和 ErrorState。
3. 实现 HTTP client、统一 ApiError、分页类型、格式化工具和权限工具。
4. 建立 QueryClient、Error Boundary 和测试渲染辅助工具。

验收：基础组件支持键盘焦点与禁用状态；请求错误可以被统一解析。

## 阶段 3：实体模型与模拟 API

1. 为 session、device、product、transaction、logistics、user、audit 建立 Zod Schema。
2. 建立中文模拟数据与内存数据库，彻底移除乱码数据。
3. 实现 `/api/v1` MSW handlers、分页、搜索、筛选、写操作和 RBAC 校验。
4. 实现正常、慢速、离线、随机失败四种场景。

验收：Schema 与权限工具有单元测试，handlers 可在组件测试中运行。

## 阶段 4：认证、路由与应用壳层

1. 实现 Zustand 会话 Store 和登录功能。
2. 实现懒加载路由、ProtectedRoute、PermissionGuard、403 与 404 页面。
3. 实现响应式 Sidebar、Topbar、移动抽屉与设备脉冲条。
4. 实现全局 Toast、查询错误反馈和模拟场景切换器。

验收：四个演示账号可登录；权限控制覆盖路由、功能和 API。

## 阶段 5：业务页面

1. Dashboard：摘要、设备状态、销售趋势、告警与补货待办。
2. Devices：搜索筛选、分页、添加设备和远程重启。
3. Products：库存列表、低库存筛选、编辑库存与价格。
4. Sales：交易筛选、状态、详情和 CSV 报表导出。
5. Logistics：任务创建、状态流转和补货完成。
6. Access：用户列表、角色权限说明与审计日志。

验收：每个页面都包含加载、空、错误和正常状态，写操作正确失效缓存。

## 阶段 6：质量、文档与验收

1. 补齐单元、组件、集成和关键 E2E 测试。
2. 检查响应式布局、键盘操作、焦点、对比度和 reduced motion。
3. 检查路由拆包、重复请求和明显渲染性能问题。
4. 编写快速开始、架构、路由权限、状态请求、表单、设计、测试、性能和 CI 文档。
5. 添加 GitHub Actions 和提交钩子配置。
6. 执行 lint、类型检查、测试、构建和浏览器截图验收。

验收：全部本地质量门禁通过；文档内容与真实实现一致；桌面和移动端核心流程可用。

## 实施约束

- 每一阶段结束后运行至少类型检查和生产构建。
- 页面不得直接调用 `fetch` 或读写模拟数据库。
- 服务端状态不得复制到 Zustand。
- 不用 barrel 文件聚合大型业务模块；导入路径保持明确。
- 不引入规格之外的后端、数据库或第三方云服务。
- 如依赖安装或浏览器下载受网络限制，先完成不依赖网络的实现，再请求必要授权。
