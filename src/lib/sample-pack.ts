import type { Flashcard, KeyPoint, Question, StudyPack } from "@/types/study-pack";

export const SAMPLE_STUDY_PACK: StudyPack = {
  id: "sample-computer-networks",
  title: "计算机网络 · 期末核心通关包",
  courseTag: "计算机网络",
  createdAt: "2026-12-30T12:00:00.000Z",
  sourceFileName: "计算机网络期末复习讲义_示例.pptx",
  sourceCharCount: 14860,
  pageCount: 68,
  mode: "ai",
  summary:
    "本通关包覆盖大学《计算机网络》期末最高频的 8 大核心考点，重点串联传输层（TCP 握手挥手、流量控制、拥塞控制）、网络层（CIDR 子网划分、ARP）及应用层（HTTP/HTTPS、DNS）。建议优先攻克带三星标记的必考机制与计算题，配合错题本和速背卡完成考前冲刺。",
  keyPoints: [
    {
      id: "kp-1",
      chapter: "第 1 章 体系结构",
      title: "OSI 七层模型与 TCP/IP 四层/五层模型对比",
      importance: 2,
      explanation:
        "OSI 七层自下而上为：物理层、数据链路层、网络层、传输层、会话层、表示层、应用层。TCP/IP 四层将物理与数据链路合并为网络接口层，将会话、表示、应用合并为应用层；教学常用五层模型（物理、链路、网络、传输、应用）。常见协议归属：HTTP/DNS/FTP 在应用层，TCP/UDP 在传输层，IP/ICMP 在网络层，以太网/PPP 在数据链路层。",
      pitfall:
        "ARP 协议常被问到属于哪一层：它介于网络层和数据链路层之间，部分教材归入网络层，部分归入链路层，做题时留意课程教材口径；ICMP 明确属于网络层（IP 的辅助协议）。",
      mnemonic: "物链网传会表应（七层），应用层打包数据，传输层加端口，网络层加 IP，链路层加 MAC。",
    },
    {
      id: "kp-2",
      chapter: "第 4 章 传输层",
      title: "TCP 三次握手与四次挥手",
      importance: 3,
      explanation:
        "三次握手建立全双工连接：① 客户端发 SYN=1, seq=x（SYN_SENT）；② 服务端回 SYN=1, ACK=1, seq=y, ack=x+1（SYN_RCVD）；③ 客户端发 ACK=1, seq=x+1, ack=y+1（ESTABLISHED）。四次挥手断开连接：因 TCP 全双工，服务端收到 FIN 后可能还有数据要发，所以先回 ACK（CLOSE_WAIT），数据发完再发 FIN（LAST_ACK）；客户端收到后回 ACK 并进入 TIME_WAIT 状态等待 2MSL。",
      pitfall:
        "两个高频简答坑：① 为什么不是两次握手？防止已失效的连接请求报文段突然传到服务端造成资源浪费；② TIME_WAIT 为什么等待 2MSL？保证最后一个 ACK 能到达服务端，并让本连接产生的所有旧报文段从网络中消失。",
      mnemonic: "握手合并省一步（SYN+ACK），挥手拆开因全双工；最后还要等 2MSL，防丢 ACK 清残留。",
    },
    {
      id: "kp-3",
      chapter: "第 4 章 传输层",
      title: "TCP 拥塞控制：慢开始、拥塞避免、快重传与快恢复",
      importance: 3,
      explanation:
        "发送方维护拥塞窗口 cwnd 和慢开始门限 ssthresh。① 慢开始：cwnd 从 1 MSS 起每轮 RTT 翻倍（指数增长），达到 ssthresh 后转入拥塞避免；② 拥塞避免：每轮 RTT 线性加 1（加法增大）；③ 超时重传：判定严重拥塞，ssthresh = cwnd/2，cwnd 重置为 1 重新慢开始；④ 快重传与快恢复：连续收到 3 个重复 ACK 时立即重传，ssthresh = cwnd/2，cwnd 直接设为新的 ssthresh 进入拥塞避免（不降回 1）。",
      pitfall:
        "画图计算题最容易错两点：一是把 ssthresh 设为“拥塞时 cwnd 的一半”而不是上一次门限的一半；二是混淆“超时”与“3 个重复 ACK”后的 cwnd 初值（超时回 1，快恢复回 ssthresh）。",
      mnemonic: "慢开始翻倍走，过门限加一溜；超时一棍打回一，三重复 ACK 砍半走。",
    },
    {
      id: "kp-4",
      chapter: "第 4 章 传输层",
      title: "滑动窗口与流量控制",
      importance: 3,
      explanation:
        "流量控制是为了让发送速率不超过接收方的处理能力，通过 TCP 首部的窗口字段（rwnd，接收窗口）实现端到端控制。发送方实际发送窗口上限 = min(cwnd, rwnd)。当接收方缓存满时返回 rwnd=0 通知发送方暂停，并启动持续计时器定期发送零窗口探测报文，防止双方死锁。",
      pitfall:
        "流量控制与拥塞控制的区别：流量控制是“点对点”（接收方拉不住发送方），拥塞控制是“全局性”（网络路由器堵住了）。不要在简答题里混为一谈。",
      mnemonic: "流量控制看接收（rwnd），拥塞控制看网络（cwnd），真正能发取最小。",
    },
    {
      id: "kp-5",
      chapter: "第 5 章 应用层",
      title: "HTTP / HTTPS 与 TLS 握手核心原理",
      importance: 2,
      explanation:
        "HTTP 是无状态明文协议（默认端口 80）；HTTPS = HTTP + TLS/SSL（默认端口 443），解决窃听、篡改和冒充三大风险。TLS 握手采用“非对称加密协商对称密钥 + 对称加密传输业务数据”的混合加密方案，并借助 CA 数字证书验证服务器身份。",
      pitfall:
        "不要误以为 HTTPS 全程使用非对称加密。非对称加密开销大，只在握手阶段安全交换会话密钥（或密钥协商参数），真正传输网页内容使用的是对称加密。",
      mnemonic: "证书验明正身，非对称传钥匙，对称加密运货物。",
    },
    {
      id: "kp-6",
      chapter: "第 5 章 应用层",
      title: "DNS 域名解析：递归查询与迭代查询",
      importance: 2,
      explanation:
        "DNS 默认使用 UDP 53 端口进行快速查询；当响应报文超过 512 字节或进行主从区域传送时使用 TCP 53 端口。典型解析流程：主机向本地域名服务器发“递归查询”（替我查到底）；本地域名服务器向根、顶级、权限域名服务器发“迭代查询”（依次问下一跳地址）。",
      pitfall:
        "题目常问“主机发一次查询，本地域名服务器向根/顶级/权威查了 3 次，各自叫什么？”记住：主机→本地是递归，本地→外部是迭代。",
      mnemonic: "主机当甩手掌柜（递归），本地服务器跑断腿（迭代）。",
    },
    {
      id: "kp-7",
      chapter: "第 3 章 网络层",
      title: "IP 子网划分与 CIDR 无分类编址",
      importance: 3,
      explanation:
        "CIDR 表示法如 192.168.1.0/26，前 26 位为网络前缀，后 6 位为主机号。该子网总地址数 = 2^6 = 64，可用主机地址数 = 2^6 - 2 = 62（全 0 为网络地址，全 1 为广播地址）。子网掩码中 1 的个数等于前缀长度，将 IP 与掩码按位“与”即得网络地址。",
      pitfall:
        "求“最多可分配多少台主机”必须减 2！求“划分后子网掩码是多少”时，若需容纳 N 台主机，主机位数 k 需满足 2^k - 2 >= N（而不是 2^k >= N）。",
      mnemonic: "网络位在前掩码为 1，主机位在后算 2^k 减 2，IP 与掩码按位与出网段。",
    },
    {
      id: "kp-8",
      chapter: "第 3 章 网络层",
      title: "ARP 地址解析协议工作原理",
      importance: 2,
      explanation:
        "已知目标 IP 地址求对应 MAC 地址时使用 ARP。主机先查本地 ARP 高速缓存；未命中则在局域网内发送广播 ARP 请求（目的 MAC 为 FF:FF:FF:FF:FF:FF）；只有 IP 匹配的目标主机以单播方式回复 ARP 响应，并带上自己的 MAC 地址。",
      pitfall:
        "ARP 请求是“广播”，ARP 响应是“单播”！另外跨网段通信时，ARP 解析的是默认网关（路由器接口）的 MAC 地址，而非远端目标主机的 MAC 地址。",
      mnemonic: "广播大喊找 IP，目标悄悄单播回；出了局域网，先找网关 MAC。",
    },
  ] satisfies KeyPoint[],
  questions: [
    {
      id: "q-1",
      type: "single",
      difficulty: "basic",
      relatedPointTitle: "TCP 三次握手与四次挥手",
      question: "在 TCP 建立连接的三次握手中，服务端发送第二次握手报文段时，其首部控制位和确认号分别为？",
      options: [
        "SYN=1, ACK=0, ack=x+1",
        "SYN=1, ACK=1, ack=x+1",
        "SYN=0, ACK=1, ack=x+1",
        "SYN=1, ACK=1, ack=y+1",
      ],
      answer: "B",
      explanation:
        "第二次握手服务端需要同时确认客户端的 SYN（ACK=1, ack=x+1）并请求建立反向连接（SYN=1, seq=y），因此选 B。",
    },
    {
      id: "q-2",
      type: "single",
      difficulty: "hard",
      relatedPointTitle: "TCP 拥塞控制：慢开始、拥塞避免、快重传与快恢复",
      question: "某 TCP 连接当前拥塞窗口 cwnd = 16 MSS，慢开始门限 ssthresh = 8 MSS。若此时发送方连续收到 3 个重复 ACK，执行快重传和快恢复后，ssthresh 和 cwnd 应分别调整为？",
      options: [
        "ssthresh = 8, cwnd = 1",
        "ssthresh = 8, cwnd = 8",
        "ssthresh = 4, cwnd = 4",
        "ssthresh = 16, cwnd = 8",
      ],
      answer: "B",
      explanation:
        "连续收到 3 个重复 ACK 触发快重传与快恢复：ssthresh 设为当前 cwnd 的一半（16/2 = 8），cwnd 直接设为新的 ssthresh（8）并进入拥塞避免，不会重置为 1。",
    },
    {
      id: "q-3",
      type: "single",
      difficulty: "basic",
      relatedPointTitle: "IP 子网划分与 CIDR 无分类编址",
      question: "某子网为 192.168.10.64/26，该子网中最多可分配给主机的有效 IP 地址数量是多少？",
      options: ["30", "62", "64", "126"],
      answer: "B",
      explanation:
        "IPv4 共 32 位，前缀占 26 位，则主机号占 6 位。总地址数为 2^6 = 64，扣除网络地址（全 0）和广播地址（全 1）后可用主机地址为 62 个。",
    },
    {
      id: "q-4",
      type: "single",
      difficulty: "basic",
      relatedPointTitle: "ARP 地址解析协议工作原理",
      question: "局域网中主机 A 首次向同网段主机 B 发送 IP 数据报时，ARP 请求报文和 ARP 响应报文的发送方式分别是？",
      options: [
        "单播、广播",
        "广播、广播",
        "广播、单播",
        "组播、单播",
      ],
      answer: "C",
      explanation:
        "主机 A 不知道谁拥有 B 的 IP，只能发广播 ARP 请求；主机 B 已知 A 的 IP 和 MAC，直接发单播 ARP 响应即可。",
    },
    {
      id: "q-5",
      type: "single",
      difficulty: "hard",
      relatedPointTitle: "DNS 域名解析：递归查询与迭代查询",
      question: "在典型的 DNS 域名解析过程中，从用户主机到本地域名服务器、以及本地域名服务器到根域名服务器通常分别采用？",
      options: [
        "递归查询、迭代查询",
        "迭代查询、递归查询",
        "递归查询、递归查询",
        "迭代查询、迭代查询",
      ],
      answer: "A",
      explanation:
        "主机向本地域名服务器发起递归查询（由本地服务器代为完成查询），本地域名服务器向根、顶级、权限服务器依次发起迭代查询。",
    },
    {
      id: "q-6",
      type: "true_false",
      difficulty: "basic",
      relatedPointTitle: "HTTP / HTTPS 与 TLS 握手核心原理",
      question: "HTTPS 在整个数据通信过程中全程使用非对称加密算法对网页正文进行加密，以保证最高安全性。",
      answer: "false",
      explanation:
        "错误。非对称加密计算开销大，HTTPS 仅在 TLS 握手阶段利用非对称加密（及 CA 证书）安全协商出对称会话密钥，后续业务数据均采用对称加密传输。",
    },
    {
      id: "q-7",
      type: "true_false",
      difficulty: "hard",
      relatedPointTitle: "滑动窗口与流量控制",
      question: "TCP 发送方的实际发送窗口大小由接收窗口（rwnd）和拥塞窗口（cwnd）共同决定，取二者的最小值。",
      answer: "true",
      explanation:
        "正确。发送窗口上限 = min(rwnd, cwnd)，既要防止接收方缓存溢出（流量控制），也要防止网络链路过载（拥塞控制）。",
    },
    {
      id: "q-8",
      type: "true_false",
      difficulty: "basic",
      relatedPointTitle: "OSI 七层模型与 TCP/IP 四层/五层模型对比",
      question: "ICMP 协议（如 ping 命令使用的报文）在 TCP/IP 模型中属于传输层协议。",
      answer: "false",
      explanation:
        "错误。ICMP 是网络层协议（封装在 IP 数据报内部），用于传递差错报告和控制信息，不具备传输层的端口号概念。",
    },
    {
      id: "q-9",
      type: "short_answer",
      difficulty: "hard",
      relatedPointTitle: "TCP 三次握手与四次挥手",
      question: "简述 TCP 四次挥手中，客户端发送最后一个 ACK 后为什么必须进入 TIME_WAIT 状态并等待 2MSL？",
      answer:
        "主要有两大原因：① 保证客户端发送的最后一个 ACK 报文段能够到达服务端。若该 ACK 丢失，服务端会超时重传 FIN，客户端能在 2MSL 内收到并重发 ACK；② 防止“已失效的连接请求报文段”出现在本连接之后的新连接中，经过 2MSL 可使本连接持续时间内所产生的所有报文段都从网络中消失。",
      scoringPoints: [
        "确保最后一个 ACK 丢失时能收到重传的 FIN 并重发 ACK",
        "让本连接所有旧报文段从网络中消失，避免干扰后续新连接",
        "点出 MSL（最长报文段寿命）及重传机制更佳",
      ],
      explanation:
        "期末高频简答压轴题，答出上述两个核心要点即可拿满 90% 以上分数。",
    },
    {
      id: "q-10",
      type: "short_answer",
      difficulty: "basic",
      relatedPointTitle: "滑动窗口与流量控制",
      question: "简要说明 TCP 流量控制与拥塞控制的区别，并说明零窗口死锁是如何解决的。",
      answer:
        "流量控制是端到端的点对点控制，利用接收窗口 rwnd 防止发送方过快淹没接收方缓存；拥塞控制是全局性的网络控制，通过拥塞窗口 cwnd 防止过多数据注入网络导致路由器拥塞。当接收方通告 rwnd=0 后，发送方启动持续计时器，定期发送零窗口探测报文，接收方在响应中带回最新窗口值以打破死锁。",
      scoringPoints: [
        "流量控制：点对点，基于 rwnd 保护接收方缓存",
        "拥塞控制：全局性，基于 cwnd 保护网络链路/路由器",
        "持续计时器 + 零窗口探测报文防止死锁",
      ],
      explanation:
        "把作用范围（点对点 vs 全局）和对应窗口变量（rwnd vs cwnd）写清楚，再补上持续计时器即可。",
    },
  ] satisfies Question[],
  flashcards: [
    {
      id: "fc-1",
      front: "TCP 为什么是三次握手而不是两次？",
      back: "防止已失效的历史连接请求报文段突然延迟到达服务端，导致服务端误建立连接并白白浪费资源；同时也确保双方都能确认对方的收发能力正常。",
      tag: "传输层",
      importance: 3,
    },
    {
      id: "fc-2",
      front: "TCP 超时重传 vs 收到 3 个重复 ACK，cwnd 怎么变？",
      back: "均先令 ssthresh = cwnd / 2。\n• 超时重传：cwnd = 1（重新慢开始）\n• 3 个重复 ACK（快恢复）：cwnd = 新的 ssthresh（直接拥塞避免）",
      tag: "传输层",
      importance: 3,
    },
    {
      id: "fc-3",
      front: "CIDR 记法 /26 子网有多少个可用主机 IP？",
      back: "主机位 = 32 - 26 = 6 位；\n总地址数 = 2^6 = 64；\n可用主机数 = 64 - 2 = 62（减全 0 网络地址和全 1 广播地址）。",
      tag: "网络层",
      importance: 3,
    },
    {
      id: "fc-4",
      front: "ARP 请求与响应分别是什么传播方式？",
      back: "ARP 请求 = 广播（FF:FF:FF:FF:FF:FF）；\nARP 响应 = 单播。\n跨网段时解析的是默认网关 MAC。",
      tag: "网络层",
      importance: 2,
    },
    {
      id: "fc-5",
      front: "TCP 发送窗口上限公式是什么？",
      back: "发送窗口上限 = min(rwnd, cwnd)\nrwnd：接收窗口（流量控制）\ncwnd：拥塞窗口（拥塞控制）",
      tag: "传输层",
      importance: 3,
    },
    {
      id: "fc-6",
      front: "HTTP 与 HTTPS 默认端口及加密方式？",
      back: "HTTP：端口 80，明文；\nHTTPS：端口 443，TLS 混合加密（CA 证书验证 + 非对称加密协商密钥 + 对称加密传输数据）。",
      tag: "应用层",
      importance: 2,
    },
    {
      id: "fc-7",
      front: "DNS 什么时候用 UDP，什么时候用 TCP？",
      back: "常规域名查询用 UDP 53（快、无连接开销）；\n响应报文超过 512 字节或区域传送时用 TCP 53。",
      tag: "应用层",
      importance: 2,
    },
    {
      id: "fc-8",
      front: "OSI 七层从下到上怎么背？",
      back: "物理 → 数据链路 → 网络 → 传输 → 会话 → 表示 → 应用\n口诀：“物链网传会表应”",
      tag: "体系结构",
      importance: 2,
    },
  ] satisfies Flashcard[],
};

function cleanLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function buildDemoPackFromText(params: {
  title: string;
  courseTag: string;
  sourceFileName: string;
  text: string;
  pageCount?: number;
  truncated?: boolean;
}): StudyPack {
  const { title, courseTag, sourceFileName, text, pageCount, truncated } = params;

  const blocks = text
    .split(/\n{2,}|(?=【第\s*\d+\s*页】)/)
    .map((b) => cleanLine(b))
    .filter((b) => b.length >= 16);

  const sourceSegments = blocks.length > 0 ? blocks : [cleanLine(text)].filter(Boolean);
  const picked = sourceSegments.slice(0, 6);

  const keyPoints: KeyPoint[] = picked.map((seg, idx) => {
    const pageMatch = seg.match(/^【(第\s*\d+\s*页)】\s*(.*)$/);
    const chapter = pageMatch ? pageMatch[1] : `片段 ${idx + 1}`;
    const body = (pageMatch ? pageMatch[2] : seg).trim();
    const headingCandidate = body.split(/[。！？；:：]/)[0]?.trim() || `核心片段 ${idx + 1}`;
    const kpTitle =
      headingCandidate.length > 26 ? `${headingCandidate.slice(0, 26)}…` : headingCandidate;

    return {
      id: `demo-kp-${idx + 1}`,
      chapter,
      title: kpTitle,
      importance: idx < 2 ? 3 : idx < 4 ? 2 : 1,
      explanation: body.length > 220 ? `${body.slice(0, 220)}…` : body,
      pitfall: "当前为离线演示预览模式，尚未调用大模型提炼高频易错点。配置 API Key 后即可生成完整考试分析。",
      mnemonic: "开启 AI 模式后会自动生成针对该考点的速记口诀。",
    };
  });

  const flashcards: Flashcard[] = keyPoints.slice(0, 5).map((kp, idx) => ({
    id: `demo-fc-${idx + 1}`,
    front: `【${kp.chapter}】如何理解「${kp.title}」？`,
    back: kp.explanation,
    tag: courseTag || "预览",
    importance: kp.importance,
  }));

  const questions: Question[] = keyPoints.slice(0, 4).map((kp, idx) => {
    if (idx === 0) {
      return {
        id: "demo-q-1",
        type: "short_answer",
        difficulty: "basic",
        relatedPointTitle: kp.title,
        question: `请结合你的课件内容，简要复述「${kp.title}」的核心含义。（演示预览题）`,
        answer: kp.explanation,
        scoringPoints: [
          "准确说出课件中该概念的定义或步骤",
          "配齐右上角 API Key 后可生成精准单选/判断/简答套题",
        ],
        explanation: "演示模式已成功解析你的课件原文，但不会编造虚假选项干扰复习。接入 DeepSeek 等 API 后即可一键出题。",
      };
    }

    if (idx === 1) {
      return {
        id: "demo-q-2",
        type: "true_false",
        difficulty: "basic",
        relatedPointTitle: kp.title,
        question: `判断：课件中「${kp.chapter}」提到了「${kp.title}」相关内容。`,
        answer: "true",
        explanation: `演示模式提取原文验证：${kp.explanation.slice(0, 100)}…`,
      };
    }

    const otherTitles = keyPoints
      .filter((_, i) => i !== idx)
      .map((k) => k.title)
      .slice(0, 3);
    const options = [kp.title, ...otherTitles];
    while (options.length < 4) {
      options.push(`课件其他概念 ${options.length + 1}`);
    }

    return {
      id: `demo-q-${idx + 1}`,
      type: "single",
      difficulty: "basic",
      relatedPointTitle: kp.title,
      question: `根据课件「${kp.chapter}」，下列哪项标题与本段内容直接对应？（演示预览题）`,
      options,
      answer: "A",
      explanation: `原文摘录：${kp.explanation.slice(0, 120)}…（接入 AI 后会生成高质量干扰项与深度解析）`,
    };
  });

  return {
    id: `demo-${Date.now()}`,
    title: title || "未命名课件（演示预览包）",
    courseTag: courseTag || "未分类课程",
    createdAt: new Date().toISOString(),
    sourceFileName,
    sourceCharCount: text.length,
    pageCount,
    truncated,
    mode: "demo",
    summary: `已成功解析「${sourceFileName}」（共提取 ${text.length.toLocaleString()} 字${
      pageCount ? ` / ${pageCount} 页` : ""
    }）。当前未配置 AI API Key，因此仅展示本地文本切片预览；点击上方「配置 AI 模型」填入 DeepSeek Key（或服务端配置 .env.local）即可解锁完整的考纲提炼、智能出题与口诀生成。`,
    keyPoints,
    questions,
    flashcards,
  };
}
