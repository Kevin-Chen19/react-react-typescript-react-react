# 脉动零售 · Smart Vending Enterprise

一套面向企业级 React 学习的智能售货机运营平台。项目使用真实业务模块演示路由、RBAC、服务端状态、表单校验、Mock API、错误恢复、响应式设计、自动化测试与 CI。

## 快速开始

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。默认管理员账号已填入登录表单，也可以点击四种角色快捷切换。

| 角色       | 邮箱                | 密码        |
| ---------- | ------------------- | ----------- |
| 超级管理员 | `admin@pulse.cn`    | `admin123`  |
| 运营经理   | `ops@pulse.cn`      | `ops12345`  |
| 财务人员   | `finance@pulse.cn`  | `money123`  |
| 运维人员   | `maintain@pulse.cn` | `repair123` |

## 常用命令

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript 严格检查
npm run test          # 单元、组件与 API 集成测试
npm run test:e2e      # Playwright 端到端测试
npm run build         # 生产构建
npm run validate      # 完整质量门禁
```

完整学习路径从 [快速开始](docs/00-快速开始.md) 开始。
