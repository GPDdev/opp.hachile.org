# 同济机会站

<div align="center">
  <img alt="Tests: Node.js and browser checks" src="https://img.shields.io/badge/tests-Node.js%20%2B%20Edge-blue">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="Version: initial release" src="https://img.shields.io/badge/version-1.0.0-lightgrey">
  <img alt="JavaScript" src="https://img.shields.io/badge/language-JavaScript-orange">
</div>

[同济机会站](https://opp.hachile.org/) 汇集适合同济学生的科研项目、实习岗位和海外交流机会。你可以按方向和地点找项目，查看申请条件，把截止日期加入个人日历。本站由学生独立整理，申请信息请以主办方通知为准。

[使用方法](#使用方法) / [语言入口](#语言入口) / [本地运行](#本地运行) / [维护项目](#维护项目) / [许可](#许可)

## 使用方法

- 搜索机构、研究领域或项目名，再按类别、地点、学科和截止日筛选。
- 打开项目详情，查看申请说明和官方通知。点击日期旁的日历图标下载 `.ics` 文件。只公布日期的项目导出为全天事件，注明时区的项目保留实际截止时刻。
- 点击书签可将项目加入[我的收藏](https://opp.hachile.org/?view=saved)。访客收藏存入当前浏览器的 `localStorage`，八种语言共享。清除站点数据会删除本机收藏。
- 登录 [UniGun](https://unigun.hachile.org/) 后，账号只同步收藏的项目编号。点击「导入本机收藏」可把原有收藏加入账号。退出本站后仍可查看本机收藏。
- 切换语言保留当前搜索、筛选、排序和视图。分享网址可复现筛选条件，链接不包含收藏列表。

## 语言入口

| 语言 | 路径 | 语言 | 路径 |
| --- | --- | --- | --- |
| 简体中文 | [`/`](https://opp.hachile.org/) | 繁體中文 | [`/fz/`](https://opp.hachile.org/fz/) |
| English | [`/en/`](https://opp.hachile.org/en/) | 日本語 | [`/ja/`](https://opp.hachile.org/ja/) |
| 한국어 | [`/ko/`](https://opp.hachile.org/ko/) | Deutsch | [`/de/`](https://opp.hachile.org/de/) |
| Français | [`/fr/`](https://opp.hachile.org/fr/) | Italiano | [`/it/`](https://opp.hachile.org/it/) |

## 本地运行

仓库已包含静态页面。用 Python 3 从仓库根目录启动本地服务器，再访问 [本地首页](http://127.0.0.1:8080/)。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

联调登录时改用 `python -m http.server 18793 --bind 127.0.0.1`，启动 [UniGun 本地服务](https://github.com/GPDdev/unigun.hachile.org) 后访问 [localhost:18793](http://localhost:18793/)。其他预览端口仅支持访客收藏。

修改内容后使用 Node.js 22 或更高版本重新生成页面。生成器只依赖 Node.js 内置模块。

```sh
node tools/build.mjs
node tools/build.mjs --check
node --check assets/app.js
```

## 维护项目

1. 对照原机构通知编辑 [机会数据](data/opportunities.json)。每条使用唯一、稳定的 `id`，分类为 `research`、`intern` 或 `exchange`。机构、标题、详情的八项翻译依次为简中、繁中、英语、日语、韩语、德语、法语和意大利语。
2. 精确截止时间 `end` 使用含时区的 ISO 8601 格式。若只公布日期，填写 `YYYY-MM-DD` 和当地 `offset`。没有明确日期就省略 `end`。有不同批次时分别核对日历和详情。
3. 新增筛选项时同步 [界面翻译](data/translations.json)，在 [图标来源](assets/marks/sources.json) 登记机构图标。完成核对后更新 [核对日期](data/metadata.json)。项目内容由人工维护。
4. 运行生成与检查命令，同时提交八个入口及 `assets/search.js` 的变化。GitHub Pages 从 `main` 分支根目录发布，保留 `CNAME` 与 `.nojekyll`。

欢迎通过 [Issues](https://github.com/GPDdev/opp.hachile.org/issues) 提供主办方公告链接和待修正的条目。请勿提交个人申请材料。

## 许可

源代码使用 [MIT 许可证](LICENSE)。各机构名称、标识和原始通知的权利归原权利人所有。标识仅用于识别信息来源。
