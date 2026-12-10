---
title: "让 ChatGPT 看记录，但不接管系统"
description: "Integ.Life ChatGPT Connector 通过只读 MCP 连接提供授权记录，让 AI 获得真实上下文，同时把决定和修改权留给用户。"
pubDate: "2026-08-06"
tags: ["AI", "MCP", "复盘", "隐私"]
coverImage: "/images/covers/chatgpt-review-without-control.webp"
coverAlt: "手写笔记的人与用于审阅关联记录的透镜"
heroImage: "/images/posts/day-in-integ-life/chatgpt-connector.png"
heroAlt: "Integ.Life ChatGPT Connector 页面展示 MCP 地址和只读范围"
visualMode: "hero"
translationKey: "chatgpt-review-without-control"
draft: false
featured: true
---

这是 Integ.Life 近期功能更新系列的最后一篇。

AI 建议常常很泛，原因很简单：AI 看不到问题背后的记录。如果我问“这一周过得怎么样”，却没有提供 Todos、Notes、Goals、专注记录和钱的流动，回答只能基于我临时想起来的故事。

把全部上下文复制进聊天很麻烦；直接给 AI 广泛修改权限，则是另一种错误。现在的 Integ.Life ChatGPT Connector 尝试了一条更窄的中间路线：通过 MCP 提供经过授权的只读上下文。

## 从证据开始复盘

连接完成后，ChatGPT 可以读取 Connector 暴露的 Integ.Life 记录，并回答这类问题：

- 这一周有哪些重要 Todo 真正推进了？
- 哪些目标获得了专注时间，哪些完全没有？
- 哪些 open loop 反复出现在笔记和想法里？
- 钱和注意力的流向，是否符合我口头上认为重要的事情？
- 哪些内容最应该带到明天？

区别不是模型突然无所不知，而是复盘从结构化记录开始，不再只依赖一段匆忙总结。

## 只读是一项产品决定

Connector 的只读边界是有意设计的。ChatGPT 可以读取上下文、比较记录、总结模式、提出更好的后续问题，但不会通过这条连接直接修改个人系统。

这样，控制回路会保持清晰。AI 可以建议把一条逾期任务拆小，但是否拆分由用户决定；AI 可以发现某个目标最近没有执行证据，但应该调整目标、计划还是优先级，仍然由用户判断。

对于个人操作系统，这个区别非常重要。这些记录涉及承诺、关系、时间和钱。辅助不应该悄悄变成权力。

## 授权边界应该看得见

Connector 使用网页授权，而不是要求用户把私密数据或长期凭证粘贴进对话。设置页面会说明 MCP 地址和可读取范围。

这形成了一条可以检查的边界：主动连接，理解允许读取的内容，不再需要时可以撤销访问。

## 连接以后，问题要更具体

最有用的 prompt 不是“帮我优化整个人生”，而是边界清楚的复盘问题：

- “比较我原本的计划和实际专注时间去了哪里。”
- “找出反复逾期的 Todo，并建议更小的下一步。”
- “总结本周还没解决的想法，但不要替我创造新任务。”
- “每个结论都先展示证据，再提供建议。”

这种提问保留了健康分工：Integ.Life 保存长期记录，Connector 提供授权上下文，ChatGPT 帮助解释，而意义和行动仍然由用户负责。

回看整个系列，同一个原则不断出现：文件夹帮助整理记忆，但不阻碍记录；聚焦视图把任务库存变成当前决定；MCP 让 AI 获得上下文，但不交出控制权。

目标不是最大程度自动化，而是在边界清楚的前提下保持连续性。
