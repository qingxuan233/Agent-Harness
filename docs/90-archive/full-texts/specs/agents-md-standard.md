# AGENTS.md 开放标准规范

> 原文存档：[英文原件](../../originals/spec-agentsmd.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

[AGENTS.md](https://agents.md) 是一种简洁、开放的格式，用于为编程智能体（Coding Agents）提供行动指引。

可以把 `AGENTS.md` 视作**面向智能体的 README**：它是一个专门且位置可预期的配置文件，用于提供项目上下文与执行指令，帮助 AI 编程智能体高效开展工作。

以下是一份最小化的 `AGENTS.md` 文件示例：

```markdown
# Sample AGENTS.md file（AGENTS.md 示例文件）

## Dev environment tips（开发环境提示）
- Use `pnpm dlx turbo run where <project_name>` to jump to a package instead of scanning with `ls`.
  （使用 `pnpm dlx turbo run where <project_name>` 直接定位包路径，避免使用 `ls` 逐层扫描。）
- Run `pnpm install --filter <project_name>` to add the package to your workspace so Vite, ESLint, and TypeScript can see it.
  （运行 `pnpm install --filter <project_name>` 将该包加入工作区，使 Vite、ESLint 与 TypeScript 能够识别它。）
- Use `pnpm create vite@latest <project_name> -- --template react-ts` to spin up a new React + Vite package with TypeScript checks ready.
  （使用 `pnpm create vite@latest <project_name> -- --template react-ts` 快速初始化一个内置 TypeScript 校验的 React + Vite 包。）
- Check the name field inside each package's package.json to confirm the right name—skip the top-level one.
  （核对每个包内 `package.json` 中的 `name` 字段以确认准确包名——不要使用顶层根目录的名称。）

## Testing instructions（测试指令）
- Find the CI plan in the .github/workflows folder.
  （CI 执行方案位于 `.github/workflows` 目录中。）
- Run `pnpm turbo run test --filter <project_name>` to run every check defined for that package.
  （运行 `pnpm turbo run test --filter <project_name>` 执行为该包定义的所有检查项。）
- From the package root you can just call `pnpm test`. The commit should pass all tests before you merge.
  （在包根目录下可直接执行 `pnpm test`。合并前，提交必须通过全部测试。）
- To focus on one step, add the Vitest pattern: `pnpm vitest run -t "<test name>"`.
  （若需聚焦单个测试步骤，可附加 Vitest 过滤参数：`pnpm vitest run -t "<test name>"`。）
- Fix any test or type errors until the whole suite is green.
  （修复所有测试失败或类型错误，直至整套测试套件全部通过。）
- After moving files or changing imports, run `pnpm lint --filter <project_name>` to be sure ESLint and TypeScript rules still pass.
  （移动文件或修改导入路径后，运行 `pnpm lint --filter <project_name>` 以确保 ESLint 与 TypeScript 规则仍保持通过。）
- Add or update tests for the code you change, even if nobody asked.
  （为你修改的代码补充或更新对应测试，即便未被显式要求。）

## PR instructions（Pull Request 提交规范）
- Title format: [<project_name>] <Title>
  （标题格式：`[<project_name>] <Title>`）
- Always run `pnpm lint` and `pnpm test` before committing.
  （提交前务必运行 `pnpm lint` 与 `pnpm test`。）
```

## 官方网站

本仓库同时包含一个托管于 https://agents.md/ 的基础 Next.js 网站，用于以简明方式阐释项目目标并展示若干范例。

### 本地运行该应用

1. 安装依赖：
   ```bash
   pnpm install
   ```
2. 启动开发服务器：
   ```bash
   pnpm run dev
   ```
3. 打开浏览器并访问 `http://localhost:3000`。
