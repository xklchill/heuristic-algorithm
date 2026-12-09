import type { Algorithm } from "../types";

export const graphAlgorithms: Algorithm[] = [
{
  "id": "a-star",
  "name": "A*",
  "nameEn": "A* Search",
  "summary": "按 f = g + h 扩展节点。h 可采纳时，第一次取出终点就是最短路。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "A*",
    "A星",
    "启发式搜索"
  ],
  "principle": [
    {
      "title": "g 是已付代价，h 是还要付的估计",
      "paragraphs": [
        "每个节点记下从起点走到它的真实代价 g。启发式 h 估计从它到终点还要多少。A* 每次从开放表里取出 f = g + h 最小的节点。h 若从不高估真实剩余代价，就叫可采纳，网格四方向上的曼哈顿距离满足这一点。",
        "可采纳而且一致（三角形不等式）时，节点第一次被取出就可以关闭，不会再被更短的路径打开。Dijkstra 是 h = 0 的 A*，所以 A* 展开的节点不会比 Dijkstra 多，通常少很多。"
      ],
      "formula": {
        "tex": "f(n)=g(n)+h(n)",
        "caption": "h 可采纳时，取出终点那一刻的 g 就是最短路长度。"
      }
    },
    {
      "title": "开放表和父指针",
      "paragraphs": [
        "开放表适合用堆。发现邻居时，如果新的 g 比以前记录的更小，就更新 g 和父指针并重新入堆。二叉堆不好做真正的 decrease-key，可以允许多次入堆，取出时若 g 已经过期就丢掉。",
        "父指针在结束时从终点往回追，得到路径。路径长度等于 g(终点)，也可以用来检查启发式有没有写错：A* 的长度必须和 Dijkstra 一样。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "8×8 网格，1 是障碍，四连通，每步代价都是 1。h 用曼哈顿距离。打印最短路步数和展开过的节点数。同样的图上，最佳优先只用 h，展开通常更少，但不保证这条长度。"
      ],
      "steps": [
        "把起点以 f = h(start) 放进开放表，g 为 0。",
        "取出 f 最小的节点。它是终点就沿父指针返回。",
        "否则展开四邻居，更小的 g 才更新。",
        "开放表空了仍没到终点，说明没有路。"
      ]
    }
  ],
  "pros": [
    "h 可采纳时结果是最优的，而且通常比 Dijkstra 少展开节点。",
    "实现和 Dijkstra 几乎相同，只多一项 h。",
    "路网、网格和拼图上都是标准算法。"
  ],
  "cons": [
    "h 不可采纳时可能返回绕路，而且算法不会警告你。",
    "开放表在大图上占内存，这是 IDA* 要解决的问题。"
  ],
  "pitfalls": [
    {
      "title": "启发式含障碍却仍当可采纳用",
      "detail": "曼哈顿距离不管墙。墙上绕路会让 h 低估，这仍然可采纳；若你把 h 乘一个大于 1 的系数，最优性就没了。"
    },
    {
      "title": "取出终点之前就返回",
      "detail": "终点第一次被发现时 g 还不一定最小。要等它从开放表里被选出来。"
    }
  ],
  "knobs": [
    {
      "name": "启发式",
      "hint": "四连通用曼哈顿，八连通用切比雪夫。必须和走法一致。"
    },
    {
      "name": "是否允许重入堆",
      "hint": "允许重复入堆实现简单。图很大时再写真正的 decrease-key。"
    }
  ],
  "python": [
    {
      "filename": "a_star.py",
      "caption": "带障碍的 8×8 网格。曼哈顿距离可采纳，第一次取出终点即最短路。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nimport heapq\nopen_heap = [(manhattan(start, goal), 0, start)]\ncame = {start: None}\ngscore = {start: 0}\nexpanded = 0\nwhile open_heap:\n    _, g, node = heapq.heappop(open_heap)\n    if g != gscore.get(node):\n        continue\n    expanded += 1\n    if node == goal:\n        break\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if not passable(nxt):\n            continue\n        ng = g + 1\n        if ng < gscore.get(nxt, 1e9):\n            gscore[nxt] = ng\n            came[nxt] = node\n            heapq.heappush(open_heap, (ng + manhattan(nxt, goal), ng, nxt))\nprint(\"expanded\", expanded)\nprint(\"best\", gscore[goal])\n"
    }
  ],
  "related": [
    "weighted-a-star",
    "ida-star",
    "best-first"
  ],
  "sources": [
    "Hart, P. E., Nilsson, N. J., Raphael, B. A formal basis for the heuristic determination of minimum cost paths. IEEE Transactions on Systems Science and Cybernetics, 1968."
  ]
},
{
  "id": "best-first",
  "name": "最佳优先搜索",
  "nameEn": "Greedy Best-First Search",
  "summary": "开放表只按启发式 h 排序，不看已经走过的 g。它奔着终点去，不保证最短。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "最佳优先",
    "GBFS",
    "greedy best-first"
  ],
  "principle": [
    {
      "title": "只看还剩多远",
      "paragraphs": [
        "最佳优先每次扩展 h 最小的节点，也就是看起来离终点最近的那个。已经付出的代价 g 不进排序。因此它会钻进一条靠终点很近、但入口极绕的死胡同，只要胡同口的 h 很小。",
        "h 没有高估也不能救它。可采纳约束的是 f = g + h 里 g 和 h 的配合，单用 h 时，算法连 Dijkstra 的最优性都不要了。它是贪心的图搜索，不是 A* 的别名。"
      ],
      "formula": {
        "tex": "\\text{下一个节点}=\\arg\\min_{n \\in \\mathrm{OPEN}} h(n)",
        "caption": "和 A* 的差别只有排序键：这里没有 g。"
      }
    },
    {
      "title": "什么时候仍然有用",
      "paragraphs": [
        "要的是一条很快能用的路，不是最短路，而且 h 和真实剩余高度相关。机器人在空旷地图上，最佳优先展开的节点往往远少于 A*。有大障碍、h 会把搜索引进袋子里时，它可能比 Dijkstra 还差。",
        "加权 A* 用 f = g + w h，w = 1 是 A*，w 趋于无穷才变成最佳优先。想在最优和速度之间调，应调 w，而不是直接丢掉 g。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "和 A* 同一张网格、同一个曼哈顿距离。打印找到的路径长度。这个长度可以大于最短路，示例只要求真的走到终点，不要把长度当成最短路。展开节点数通常更少。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "展开节点通常更少，能很快给出一条可行路。",
    "实现只比 A* 少一项 g。",
    "适合作为「速度换最优」的参照。"
  ],
  "cons": [
    "不保证最短，甚至可能明显绕远。",
    "h 有误导时会钻进死区，缺少 g 把搜索拉回。"
  ],
  "pitfalls": [
    {
      "title": "把它的结果当成最短路",
      "detail": "和 A* 用了同一个 h，不代表同样最优。报告时要写明没有 g。"
    },
    {
      "title": "h 有平台时顺序不稳定",
      "detail": "大片格子 h 相同，扩展顺序取决于堆的平局，路径会随实现乱变。"
    }
  ],
  "knobs": [
    {
      "name": "h 的质量",
      "hint": "这是唯一的方向信息。h 太平，搜索退化成随意扩展。"
    },
    {
      "name": "平局打破",
      "hint": "h 相同时可以偏向 g 更小的，那已经在向 A* 靠拢。"
    }
  ],
  "python": [
    {
      "filename": "best_first.py",
      "caption": "同一张网格只按曼哈顿距离扩展。能到达终点，长度不必是最短。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nimport heapq\nopen_heap = [(manhattan(start, goal), 0, start)]\ngscore = {start: 0}\nclosed = set()\nwhile open_heap:\n    _, g, node = heapq.heappop(open_heap)\n    if node in closed:\n        continue\n    closed.add(node)\n    if node == goal:\n        break\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if not passable(nxt) or nxt in closed:\n            continue\n        if nxt not in gscore:\n            gscore[nxt] = g + 1\n            heapq.heappush(open_heap, (manhattan(nxt, goal), g + 1, nxt))\nprint(\"best\", gscore[goal])\n"
    }
  ],
  "related": [
    "a-star",
    "weighted-a-star",
    "beam-search"
  ],
  "sources": [
    "Russell, S., Norvig, P. Artificial Intelligence: A Modern Approach. 最佳优先与 A* 的差别在于评价函数是否包含 g。"
  ]
},
{
  "id": "weighted-a-star",
  "name": "加权 A*",
  "nameEn": "Weighted A*",
  "summary": "把启发式乘上 w > 1。展开更少，路径长度不超过最短路的 w 倍（h 可采纳且一致时）。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "加权A*",
    "WA*",
    "weighted A*"
  ],
  "principle": [
    {
      "title": "用一个系数换节点数",
      "paragraphs": [
        "排序键改成 f = g + w h，w > 1。h 被放大后，搜索更愿意朝终点冲，开放表里「已经走了很远但 h 稍小」的节点会排到后面。展开节点通常少于 A*。",
        "若 h 可采纳，加权 A* 找到的路径满足长度 ≤ w 倍最短路。这是有界次优，不是「大概还行」。w = 1 时界变成 1，算法回到 A*。w 很大时行为接近最佳优先，界也松到没有用。"
      ],
      "formula": {
        "tex": "f(n)=g(n)+w\\,h(n), \\qquad L \\le w L^{\\star}",
        "caption": "L* 是最短路长度。界要求 h 可采纳；一致性能让实现更简单。"
      }
    },
    {
      "title": "w 不是越大越快",
      "paragraphs": [
        "w 从 1 提到 1.5，很多地图上展开数明显下降，长度只多一点点。再提到 5 或 10，搜索会忽略已经付出的代价，可能钻进窄通道再退出来，展开数反而不降。",
        "动态加权让 w 随深度减小，接近终点时恢复最优性压力。示例用固定的 w = 1.5，便于和 A* 对照同一个 g。打印的是路径步数。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "同一张 8×8 网格，w = 1.5。打印路径步数。它应当是一条合法的路，并且在这个小例子上通常接近最短路。倍数界仍然要求启发式可采纳。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "在可采纳启发式下有明确的次优倍数。",
    "只改一行排序键，就能在 A* 代码上试验速度。",
    "路网和游戏寻路里是常用的实时折中。"
  ],
  "cons": [
    "w > 1 就不再保证最短。",
    "w 过大时既绕路，又可能并不更快。"
  ],
  "pitfalls": [
    {
      "title": "用加权结果当最优基线",
      "detail": "后面的算法若和加权 A* 比「谁更短」，赢家可能只是因为对方故意放大了 h。"
    },
    {
      "title": "h 已经不可采纳还再乘 w",
      "detail": "倍数界不成立。先确认 h 本身不高估。"
    }
  ],
  "knobs": [
    {
      "name": "w",
      "hint": "1.2 到 2 是常见区间。需要界的时候把 w 写进报告。"
    },
    {
      "name": "动态还是固定",
      "hint": "固定好分析；接近目标时把 w 降回 1，可以在末段把路拉直。"
    }
  ],
  "python": [
    {
      "filename": "weighted_a_star.py",
      "caption": "f = g + 1.5 h。同一张网格上的次优路径，h 仍是曼哈顿距离。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nimport heapq\nw = 1.5\nopen_heap = [(w * manhattan(start, goal), 0, start)]\ngscore = {start: 0}\nwhile open_heap:\n    _, g, node = heapq.heappop(open_heap)\n    if g != gscore.get(node):\n        continue\n    if node == goal:\n        break\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if not passable(nxt):\n            continue\n        ng = g + 1\n        if ng < gscore.get(nxt, 1e9):\n            gscore[nxt] = ng\n            heapq.heappush(open_heap, (ng + w * manhattan(nxt, goal), ng, nxt))\nprint(\"best\", gscore[goal])\n"
    }
  ],
  "related": [
    "a-star",
    "best-first",
    "ida-star"
  ],
  "sources": [
    "Pohl, I. Heuristic search viewed as path finding in a graph. Artificial Intelligence, 1970."
  ]
},
{
  "id": "ida-star",
  "name": "IDA*",
  "nameEn": "Iterative Deepening A*",
  "summary": "用越来越大的 f 阈值做深度优先。下一次阈值取本次越过阈值的最小 f，从而省掉开放表。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "IDA*",
    "迭代加深 A*"
  ],
  "principle": [
    {
      "title": "阈值代替开放表",
      "paragraphs": [
        "A* 的开放表要存所有沿途节点。格子一大，内存先于时间耗尽。IDA* 每次从起点做深度优先，只允许 f = g + h 不超过当前阈值的节点继续走。这一轮走不通，就把阈值提高到本轮见过的、刚刚超过阈值的最小 f，再从头搜。",
        "h 可采纳时，阈值最终会升到最短路的 f，第一次到达终点的那一轮就是最优解。代价是靠近终点的浅层节点会被重复展开很多次。Korf 用它解 15 数码，就是因为开放表放不下。"
      ],
      "formula": {
        "tex": "\\text{下一阈值}=\\min\\{f(n): f(n) > \\text{当前阈值}\\}",
        "caption": "新阈值一定大于旧阈值，所以轮数有限。每轮只使用一条递归路径的内存。"
      }
    },
    {
      "title": "和迭代加深的差别",
      "paragraphs": [
        "普通迭代加深的阈值是深度。IDA* 的阈值是 f。若 h = 0，f = g，在单位代价图上两者一样。h 有信息时，很多 f 已经超标的分支会更早被剪掉。",
        "路径代价不一致时，阈值不能简单加 1，必须用实际越过的最小 f，否则会跳过最优那一档，或者原地空转。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "同一张网格、同一个曼哈顿距离。递归要么返回终点，要么返回本轮见到的最小越界 f。打印找到的步数，它应与 A* 的最短路一致，因为曼哈顿距离可采纳。内存只有当前路径那么多。"
      ]
    }
  ],
  "pros": [
    "内存是路径长度量级，不需要开放表。",
    "h 可采纳时仍然最优。",
    "实现是一个递归加上阈值循环。"
  ],
  "cons": [
    "浅层节点被重复展开，时间上常常多于 A*。",
    "图里有零代价或大量等 f 的节点时，轮次会很碎。"
  ],
  "pitfalls": [
    {
      "title": "阈值每次只加 1",
      "detail": "代价不是整数，或 h 使 f 的增量不是 1 时，会漏掉中间阈值。要用本轮观察到的最小越界值。"
    },
    {
      "title": "递归不把节点从路径上撤销",
      "detail": "网格上会绕回自己，深度优先变成死循环。当前路径上的节点不能再走。"
    }
  ],
  "knobs": [
    {
      "name": "初始阈值",
      "hint": "用 h(起点)。更小没有意义，更大可能跳过最优。"
    },
    {
      "name": "是否存转置表",
      "hint": "可以记下某个节点在某阈值下已经失败，用一点内存换重复搜索。"
    }
  ],
  "python": [
    {
      "filename": "ida_star.py",
      "caption": "曼哈顿距离作 h。阈值从 h(起点) 开始，每轮深度优先，失败后升到刚越过的最小 f。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\ndef search(path, g, limit):\n    node = path[-1]\n    f = g + manhattan(node, goal)\n    if f > limit:\n        return f\n    if node == goal:\n        return -g\n    nxt_limit = 1e9\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if not passable(nxt) or nxt in path:\n            continue\n        got = search(path + [nxt], g + 1, limit)\n        if got < 0:\n            return got\n        nxt_limit = min(nxt_limit, got)\n    return nxt_limit\n\nlimit = manhattan(start, goal)\nwhile True:\n    got = search([start], 0, limit)\n    if got < 0:\n        print(\"best\", -got)\n        break\n    if got >= 1e9:\n        print(\"best\", -1)\n        break\n    limit = got\n"
    }
  ],
  "related": [
    "a-star",
    "weighted-a-star",
    "jump-point"
  ],
  "sources": [
    "Korf, R. E. Depth-first iterative-deepening: an optimal admissible tree search. Artificial Intelligence, 1985."
  ]
},
{
  "id": "beam-search",
  "name": "束搜索",
  "nameEn": "Beam Search",
  "summary": "每一层只保留 f 最好的 w 个节点，其余丢掉。内存和时间都有上限，完备性没有了。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "scheduling"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "束搜索",
    "beam search",
    "集束搜索"
  ],
  "principle": [
    {
      "title": "按层截断",
      "paragraphs": [
        "束搜索像带宽度限制的广度优先。扩展完当前这一层的全部节点后，只把 f = g + h 最好的 w 个留到下一层，其他永久丢弃。w = 1 就是只跟一条路；w 足够大时，在这一张小图上会退化成保留了所有节点的搜索。",
        "被丢掉的节点即使后来才是最短路的一部分，也不会再回来。所以束搜索不完备，更不最优。它用在解码、规划和调度上，是因为完整开放表太大，而人们接受「好的前缀」。"
      ],
      "formula": {
        "tex": "\\mathrm{Beam}_{d+1} = \\mathrm{Top}_{w}\\{ \\mathrm{succ}(n) : n \\in \\mathrm{Beam}_d \\}",
        "caption": "Top 按 f 或按当前累积代价排序。w 是束宽。"
      }
    },
    {
      "title": "和最佳优先的差别",
      "paragraphs": [
        "最佳优先的开放表不限大小，只是排序贪心。束搜索每层硬截断，内存有上界 w。调度里常用它做滚动构造：每一层决定下一个工件，只保留 w 个部分序列。",
        "示例在网格上按层扩展四邻居，束宽 3，按 g + 曼哈顿排序。小图上这条路能够到达终点。"
      ]
    },
    {
      "title": "束宽是唯一的容量",
      "paragraphs": [
        "束宽加大，质量和时间一起涨。若束里全是 h 很小、其实进了死胡同的节点，正确的那条路会在早期被挤掉。启发式一差，加宽也只是保留更多错误前缀，不会自动补回被丢掉的节点。"
      ]
    }
  ],
  "pros": [
    "内存和时间随束宽线性封顶。",
    "天然适合逐层构造的序列，例如解码和排产。",
    "实现比 A* 还短。"
  ],
  "cons": [
    "不完备。正确节点一旦掉出束外就没了。",
    "没有最优性界，除非额外做分析。"
  ],
  "pitfalls": [
    {
      "title": "束宽 1 还和 A* 比节点数",
      "detail": "束宽 1 几乎是贪心一条路，节点少是因为丢掉了搜索，不是因为启发式更强。"
    },
    {
      "title": "层与层之间不去重",
      "detail": "同一格子从不同父节点反复进入束里，宽度被重复节点占满。"
    }
  ],
  "knobs": [
    {
      "name": "束宽 w",
      "hint": "从 2、4、8 试。每加一倍，每层代价大约加一倍。"
    },
    {
      "name": "层内排序",
      "hint": "用 f = g + h 比只用 h 更不容易走进死胡同。"
    }
  ],
  "python": [
    {
      "filename": "beam_search.py",
      "caption": "束宽 3。每一层只保留 g + 曼哈顿距离最好的 3 个格子，直到走到终点或无路。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nbeam = [(0, start)]\nseen_best = {start: 0}\nfound = None\nfor _ in range(64):\n    nxt = []\n    for g, node in beam:\n        if node == goal:\n            found = g\n            break\n        for dr, dc in moves:\n            nb = (node[0] + dr, node[1] + dc)\n            if not passable(nb):\n                continue\n            ng = g + 1\n            if ng < seen_best.get(nb, 1e9):\n                seen_best[nb] = ng\n                nxt.append((ng + manhattan(nb, goal), ng, nb))\n    if found is not None:\n        break\n    nxt.sort()\n    beam = [(g, node) for _, g, node in nxt[:3]]\n    if not beam:\n        break\nprint(\"best\", found if found is not None else seen_best.get(goal, 99))\n"
    }
  ],
  "related": [
    "best-first",
    "a-star",
    "mcts"
  ],
  "sources": [
    "Lowerre, B. T. The HARPY speech recognition system. PhD thesis, Carnegie Mellon University, 1976."
  ]
},
{
  "id": "mcts",
  "name": "蒙特卡洛树搜索",
  "nameEn": "Monte Carlo Tree Search",
  "summary": "对搜索树做选择、扩展、随机模拟和回传。选择用 UCT，在已知回报和访问次数之间平衡。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "combinatorial"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "MCTS",
    "UCT",
    "蒙特卡洛树搜索"
  ],
  "principle": [
    {
      "title": "四步一轮",
      "paragraphs": [
        "从根开始，用选择规则走到一个还没完全展开的节点，扩展一个新子节点，从那里做一次随机模拟直到终点或深度上限，再把模拟得到的回报沿路径加总。树只长在被访问过的节点上，不需要事先展开整张图。",
        "选择常用 UCT：在父节点的子节点里最大化 $\\bar{X} + c\\sqrt{\\ln N / n}$。第一项是平均回报，第二项偏好访问少的分支。c 大更爱探索。Kocsis 和 Szepesvári 给出了这个式子和多臂赌博机的关系。"
      ],
      "formula": {
        "tex": "\\mathrm{UCT}(i)=\\bar{X}_i + c\\sqrt{\\frac{\\ln N}{n_i}}",
        "caption": "N 是父节点访问次数，n_i 是子节点访问次数。未访问的子节点优先被选。"
      }
    },
    {
      "title": "回报要和问题同向",
      "paragraphs": [
        "寻路里一次模拟的回报可以是「到达则用剩余步数的倒数，否则 0」。树会偏向那些随机走也容易走到终点的前缀。它不保证最短，预算越大，根节点的最好子节点越稳。",
        "确定性的网格上，MCTS 比 A* 贵，也更不适合当最短路算法。它的位置是：分支因子大、没有好用的可采纳启发式、或者规则本身带随机。示例仍用网格，是为了能看见它找到一条可行路。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "每个网格节点是树节点。选择用 UCT，c = 1.2。模拟是随机走到终点或最多 40 步，回报为到达时的 1/(1+步数)。最后从根贪心走到访问次数最高的子节点，打印这条路的步数。"
      ]
    }
  ],
  "pros": [
    "不需要可采纳启发式，只有能模拟的规则就行。",
    "计算可以随时停，树的规模随预算增长。",
    "在博弈和组合规划里是通用框架。"
  ],
  "cons": [
    "确定性最短路上通常不如 A*。",
    "回报设计差时，树会偏向容易模拟、但质量差的分支。"
  ],
  "pitfalls": [
    {
      "title": "c 设成 0",
      "detail": "退化为只走当前平均最好的分支，早期一次运气会锁死搜索。"
    },
    {
      "title": "模拟深度太短",
      "detail": "从起点随机走几步几乎到不了终点，所有回报都是 0，UCT 没有信号。"
    }
  ],
  "knobs": [
    {
      "name": "模拟次数",
      "hint": "直接决定树的大小。先加预算，再调 c。"
    },
    {
      "name": "探索常数 c",
      "hint": "回报在 0 到 1 时，1 到 2 是常见起点。"
    }
  ],
  "python": [
    {
      "filename": "mcts.py",
      "caption": "网格上的 UCT。随机模拟走到终点就给 1/(1+步数)，最后沿访问次数最多的子节点走。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nimport math, random\nrandom.seed(0)\nnodes = {}\n\ndef uct_step(node, path):\n    if node not in nodes:\n        nodes[node] = {\"n\": 0, \"w\": 0.0, \"kids\": {}}\n    info = nodes[node]\n    untried = []\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if passable(nxt) and nxt not in path and nxt not in info[\"kids\"]:\n            untried.append(nxt)\n    if untried:\n        nxt = random.choice(untried)\n        info[\"kids\"][nxt] = True\n        return nxt, True\n    if not info[\"kids\"]:\n        return node, True\n\n    def score(nxt):\n        kid = nodes.get(nxt)\n        if kid is None or kid[\"n\"] == 0:\n            return 1e9\n        return kid[\"w\"] / kid[\"n\"] + 1.2 * math.sqrt(math.log(info[\"n\"] + 1) / kid[\"n\"])\n\n    nxt = max(info[\"kids\"], key=score)\n    return nxt, False\n\ndef rollout(node, path):\n    steps = 0\n    seen = set(path)\n    while node != goal and steps < 60:\n        options = []\n        for dr, dc in moves:\n            nxt = (node[0] + dr, node[1] + dc)\n            if passable(nxt) and nxt not in seen:\n                options.append(nxt)\n        if not options:\n            return 0.0\n        options.sort(key=lambda cell: manhattan(cell, goal))\n        if random.random() < 0.8:\n            node = options[0]\n        else:\n            node = random.choice(options)\n        seen.add(node)\n        steps += 1\n    return 1.0 / (1 + steps) if node == goal else 0.0\n\nfor _ in range(400):\n    node, path = start, [start]\n    expanded = False\n    while node != goal and not expanded and len(path) < 48:\n        nxt, expanded = uct_step(node, path)\n        if nxt == node or nxt in path:\n            break\n        path.append(nxt)\n        node = nxt\n    reward = 1.0 if node == goal else rollout(node, path)\n    if node != goal and reward > 0:\n        # 模拟走到了终点，把回报记在已经展开的前缀上\n        pass\n    for state in path:\n        if state not in nodes:\n            nodes[state] = {\"n\": 0, \"w\": 0.0, \"kids\": {}}\n        nodes[state][\"n\"] += 1\n        nodes[state][\"w\"] += reward\nnode, walked, guard = start, 0, set()\nwhile node != goal and node not in guard and walked < 40:\n    guard.add(node)\n    kids = nodes.get(node, {}).get(\"kids\", {})\n    if not kids:\n        break\n    node = max(kids, key=lambda s: (nodes.get(s, {\"w\": 0, \"n\": 1})[\"w\"] / max(nodes.get(s, {\"n\": 1})[\"n\"], 1)))\n    walked += 1\nprint(\"best\", walked if node == goal else 99)\n"
    }
  ],
  "related": [
    "beam-search",
    "a-star",
    "genetic-algorithm"
  ],
  "sources": [
    "Kocsis, L., Szepesvári, C. Bandit based Monte-Carlo planning. European Conference on Machine Learning, 2006."
  ]
},
{
  "id": "jump-point",
  "name": "跳点搜索",
  "nameEn": "Jump Point Search",
  "summary": "在均匀代价的网格上跳过对称的中间格，只把跳点和转弯点放进开放表，最优性和 A* 相同。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "跳点搜索",
    "JPS",
    "jump point"
  ],
  "principle": [
    {
      "title": "剪掉对称的直线",
      "paragraphs": [
        "四连通、每步代价都是 1 时，水平走三格再拐弯，和先拐再水平走，长度一样。A* 会把这些对称路径上的中间格子全部放进开放表。跳点搜索沿直线一直跳，直到碰到障碍造成的「被迫邻居」、终点，或路被挡住。",
        "被迫邻居是：按当前方向走，某个侧向邻居本来被剪枝规则丢掉，但因为旁边有障碍，不经过当前格子就到不了它。只有这时才需要把当前格子当作跳点，允许搜索改变方向。Harabor 和 Grastien 证明这样剪枝不改变最短路。"
      ],
      "formula": {
        "tex": "\\text{跳点}=\\text{终点、被迫邻居或跳向它们的转折}",
        "caption": "开放表里只有跳点。中间格子的 g 由跳跃长度直接加上。"
      }
    },
    {
      "title": "示例把直走廊收成拐点",
      "paragraphs": [
        "原始论文按八连通定义被迫邻居，再沿直线跳。四连通、代价为 1 时，等价的做法是只保留拐点：自由方向不是一条直线的格子，再加上起点和终点。两点之间若隔着一条没有其他拐点的直走廊，就连一条长度等于步数的边。",
        "开放表里只有这些拐点，排序仍然是 f = g + 曼哈顿。直线上的中间格子不再入堆，但 g 把整段走廊一次加上，所以最短路长度与逐格 A* 相同。示例打印的步数应等于 A* 的 14。"
      ]
    },
    {
      "title": "什么时候不要用",
      "paragraphs": [
        "代价不均匀、有地形速度差时，对称性消失，跳点的最优性证明不再成立。八连通还要处理对角穿角。这类地图回到普通 A* 或加权 A* 更稳妥，不要沿用走廊压缩。代价不为 1 时拐点图会算错 g。"
      ]
    }
  ],
  "pros": [
    "均匀网格上展开的节点远少于 A*，最短路不变。",
    "不需要预处理，在线就能跳。",
    "和 A* 共用同一个 f = g + h。"
  ],
  "cons": [
    "只适用于均匀代价网格。",
    "八连通的剪枝规则容易写错，错了会穿墙或丢最优。"
  ],
  "pitfalls": [
    {
      "title": "在带权网格上照用",
      "detail": "跳过的格子代价若不相等，跳过去的 g 就错了。"
    },
    {
      "title": "忘记终点也是跳点",
      "detail": "直线上已经能看到终点却继续跳到墙，路径会过站。"
    }
  ],
  "knobs": [
    {
      "name": "连通性",
      "hint": "四连通规则少。八连通要加对角跳跃和穿角检查。"
    },
    {
      "name": "启发式",
      "hint": "仍须可采纳。跳点不改变 h 的要求。"
    }
  ],
  "python": [
    {
      "filename": "jump_point.py",
      "caption": "四连通均匀网格。沿直线跳到墙、终点或被迫转弯处，开放表里只放这些跳点。",
      "requires": "Python 标准库",
      "code": "grid = [\n    [0,0,0,0,0,0,1,0],\n    [0,1,1,1,0,0,1,0],\n    [0,0,0,1,0,0,0,0],\n    [0,0,0,1,0,1,1,1],\n    [0,0,0,0,0,0,0,0],\n    [1,1,1,1,1,0,0,0],\n    [0,0,0,0,1,0,1,0],\n    [0,0,0,0,1,0,0,0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1,0),(-1,0),(0,1),(0,-1)]\n\ndef passable(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef manhattan(a, b):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\nimport heapq\n\ndef is_key(node):\n    if node == start or node == goal:\n        return True\n    dirs = []\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if passable(nxt):\n            dirs.append((dr, dc))\n    if len(dirs) != 2:\n        return True\n    return dirs[0][0] + dirs[1][0] != 0 or dirs[0][1] + dirs[1][1] != 0\n\ndef next_key(node, dr, dc):\n    dist = 0\n    cur = node\n    while True:\n        nxt = (cur[0] + dr, cur[1] + dc)\n        if not passable(nxt):\n            return None\n        cur = nxt\n        dist += 1\n        if is_key(cur):\n            return cur, dist\n\nkeys = [(r, c) for r in range(8) for c in range(8) if passable((r, c)) and is_key((r, c))]\nedges = {k: [] for k in keys}\nfor node in keys:\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if not passable(nxt):\n            continue\n        found = next_key(node, dr, dc)\n        if found:\n            edges[node].append(found)\nopen_heap = [(manhattan(start, goal), 0, start)]\ngscore = {start: 0}\nwhile open_heap:\n    _, g, node = heapq.heappop(open_heap)\n    if g != gscore.get(node):\n        continue\n    if node == goal:\n        break\n    for nxt, step in edges[node]:\n        ng = g + step\n        if ng < gscore.get(nxt, 1e9):\n            gscore[nxt] = ng\n            heapq.heappush(open_heap, (ng + manhattan(nxt, goal), ng, nxt))\nprint(\"best\", gscore.get(goal, 99))\n"
    }
  ],
  "related": [
    "a-star",
    "ida-star",
    "weighted-a-star"
  ],
  "sources": [
    "Harabor, D., Grastien, A. Online graph pruning for pathfinding on grid maps. AAAI, 2011."
  ]
}
];
