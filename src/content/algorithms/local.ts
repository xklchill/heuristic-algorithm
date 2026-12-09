import type { Algorithm } from "../types";

export const localAlgorithms: Algorithm[] = [
{
  "id": "greedy",
  "name": "贪心构造",
  "nameEn": "Greedy Construction",
  "summary": "按当下收益最大的规则一步步做决定，不回头改已经选过的部分。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling",
    "packing",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "贪心",
    "greedy",
    "set cover",
    "前向选择"
  ],
  "principle": [
    {
      "title": "选择函数而不是搜索",
      "paragraphs": [
        "贪心不维护一群候选解，也不接受变差。它只有一条构造轨迹：从空解开始，每次用一个局部规则挑下一个元素。规则必须便宜，而且选出的元素要让解仍然合法，或者很容易补成合法。",
        "集合覆盖里，规则是新盖住的元素个数除以该集合的代价。旅行商里它退化成最近邻。特征选择里它是前向逐步：每次加入让验证误差下降最多的一个特征。三件事的骨架相同，收益的定义不同。"
      ],
      "formula": {
        "tex": "s(e)=\\frac{\\Delta \\mathrm{gain}(e)}{\\mathrm{cost}(e)}",
        "caption": "每一步只在确实带来新增收益的元素里取 s 最大者，然后把这个选择固定下来。"
      }
    },
    {
      "title": "什么时候它就是最优",
      "paragraphs": [
        "活动选择、分数背包、无负边的最小生成树能用贪心解完，是因为有交换论证：最优解里多出来的那个元素，可以换成贪心选的而不变差。这种结构不在，贪心就只是启发式。",
        "集合覆盖的贪心近似比是调和数 $H_k$，k 是最大集合的基数，而且这个界是紧的。跑得再稳也不会变成精确算法。解不够好时，把它交给局部搜索，而不是把排序规则再叠一层。"
      ]
    },
    {
      "title": "和后面几种构造的关系",
      "paragraphs": [
        "GRASP 把「只取最大」改成「从接近最大的受限候选表里随机抽」。蚁群把规则改成信息素和启发式的乘积。两者仍是构造，只是不再一条道走到黑。",
        "贪心看不见联合效应。两个单独盖不住关键元素的集合，合在一起可能刚好。前向特征选择同样看不见「两个弱特征合用才有用」。这是算法的盲区，不是随机种子的问题。"
      ],
      "steps": [
        "从空解开始，记下还没满足的需求。",
        "给每个可行动作算新增收益和代价。",
        "把收益代价比最高的动作固定进解。",
        "需求清空，或已经没有正收益动作时停止。"
      ]
    }
  ],
  "pros": [
    "一次扫描就有合法解，任何局部搜索都可以拿它当起点。",
    "问题若有拟阵或明确的交换性质，贪心本身就是最优算法。",
    "集合覆盖有已知近似比，最坏情况写得出来。"
  ],
  "cons": [
    "早期一次短视选择会锁死后半段，算法没有反悔。",
    "元素之间有强烈搭配关系时，逐步最大不等于全局最大。"
  ],
  "pitfalls": [
    {
      "title": "把规则误当成最优算法",
      "detail": "最短加工时间优先、第一次能放下就放，都只是贪心规则。它们要和 NEH、优先适应递减比，不要拿一次运行去宣布成败。"
    },
    {
      "title": "忘记除以代价",
      "detail": "大集合自然盖得多。不除以代价时，贪心会专挑又大又贵的集合，经典近似比也不再成立。"
    }
  ],
  "knobs": [
    {
      "name": "收益怎么定义",
      "hint": "覆盖个数、节约的里程、验证误差的下降，换一个定义就是另一个贪心。"
    },
    {
      "name": "平局",
      "hint": "分数相同就按编号取，结果完全确定；随机打破平局可以当成多次构造。"
    }
  ],
  "python": [
    {
      "filename": "greedy_set_cover.py",
      "caption": "16 个元素。随机子集之外补上单元素集合，保证盖得住。每步选新覆盖数除以代价最大的集合。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(0)\nm = 16\nsets, costs = [], []\nfor _ in range(24):\n    size = int(rng.integers(2, 6))\n    sets.append(set(int(v) for v in rng.choice(m, size=size, replace=False)))\n    costs.append(float(rng.uniform(1.0, 3.0)))\nfor element in range(m):\n    sets.append({element})\n    costs.append(3.0)\nuncovered, chosen = set(range(m)), []\nwhile uncovered:\n    best_i, best_score = None, -1.0\n    for i, subset in enumerate(sets):\n        gain = len(subset & uncovered)\n        if gain == 0:\n            continue\n        score = gain / costs[i]\n        if score > best_score:\n            best_i, best_score = i, score\n    chosen.append(best_i)\n    uncovered -= sets[best_i]\nprint(\"cost\", round(sum(costs[i] for i in chosen), 3))\nprint(\"best\", len(chosen))\n"
    }
  ],
  "related": [
    "hill-climbing",
    "grasp",
    "simulated-annealing"
  ],
  "sources": [
    "Chvátal, V. A greedy heuristic for the set-covering problem. Mathematics of Operations Research, 1979."
  ]
},
{
  "id": "hill-climbing",
  "name": "爬山法",
  "nameEn": "Hill Climbing",
  "summary": "只接受比当前解更好的邻居。一走到局部最优，邻域里再也没有下坡，搜索就停。",
  "family": "局部搜索",
  "tasks": [
    "continuous",
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "爬山",
    "hill climbing",
    "最陡上升",
    "首次改进"
  ],
  "principle": [
    {
      "title": "邻域决定它在爬哪座山",
      "paragraphs": [
        "爬山本身只有一条规则：产生一个邻居，比当前好就搬走，不好就扔掉。连续变量上，邻居是当前点加一个高斯步长；排列问题上，邻居常常是把一段路径反过来，也就是 2-opt。同一条规则配上不同邻域，是不同的算法。",
        "停止条件不是「迭代够了」，而是「邻域里已经没有改进」。首次改进碰到一个更好的就走；最陡改进把邻域扫完，走下降最多的那一个。最陡每一步更贵，但不一定少走弯路。"
      ],
      "formula": {
        "tex": "x \\leftarrow \\arg\\min_{y \\in N(x)} f(y) \\quad \\text{仅当该值} < f(x)",
        "caption": "没有改进时 x 就是该邻域下的局部最优，算法应停，而不是继续空转。"
      }
    },
    {
      "title": "它为什么会停在错的地方",
      "paragraphs": [
        "局部最优的定义依赖邻域。2-opt 的局部最优里可以仍然有交叉，只是任何一段反转都不会更短；换或移一个城市也许还能短。所以「爬山停了」只说明这个邻域到头了。",
        "球函数这种单峰曲面上，足够小的步长会爬到全局最优附近。多峰函数和组合问题没有这个运气。步长太大，连续爬山会从碗的这一侧直接跳到外侧；步长太小，它连碗底都爬不完。"
      ]
    },
    {
      "title": "示例在做什么",
      "paragraphs": [
        "下面先用最近邻得到一条回路，再反复做改进的 2-opt，直到任何一段反转都不缩短距离。打印的是这条局部最优回路的长度，不是全局最优。随机重启那一页用同一套 2-opt，从多条随机回路出发，才能看出单次爬山留下了多少。"
      ],
      "steps": [
        "从一条合法回路开始。",
        "枚举可反转的路段，长度下降才接受。",
        "接受后立刻从头再扫。",
        "一整轮没有任何改进时停。"
      ]
    }
  ],
  "pros": [
    "规则透明，调试时一眼能看出是评估错了还是邻域写错了。",
    "每一步都不变差，适合作为更复杂启发式里的改进子程序。",
    "邻域不大时非常快，是旅行商和调度上的默认局部搜索。"
  ],
  "cons": [
    "停在第一个局部最优，而且不会自己跳出去。",
    "最陡版本要扫完整邻域，邻域一大，单步比整次退火还贵。"
  ],
  "pitfalls": [
    {
      "title": "把停止当成收敛到全局",
      "detail": "输出稳定只说明邻域里没有更好的邻居。换一个邻域，同一个解可能立刻还能改进。"
    },
    {
      "title": "平局移动被写成改进",
      "detail": "浮点噪声会让两个几乎一样的回路来回反转。比较时要留一条小公差，否则停不下来。"
    }
  ],
  "knobs": [
    {
      "name": "邻域",
      "hint": "连续问题是步长分布，组合问题是 2-opt、交换或插入。邻域比接受准则更影响结果。"
    },
    {
      "name": "首次还是最陡",
      "hint": "首次改进更快起步；最陡改进每步更贵，后期常常差不多。"
    }
  ],
  "python": [
    {
      "filename": "hill_climbing.py",
      "caption": "10 个城市。最近邻之后做 2-opt 爬山，直到一段反转都无法再缩短回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = two_opt(nearest_neighbor(0))\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "random-restart",
    "tabu-search",
    "simulated-annealing"
  ],
  "sources": [
    "Russell, S., Norvig, P. Artificial Intelligence: A Modern Approach. 局部搜索一章给出了爬山、随机重启和模拟退火的标准关系。"
  ]
},
{
  "id": "random-restart",
  "name": "随机重启爬山",
  "nameEn": "Random-Restart Hill Climbing",
  "summary": "爬山会停在局部最优，就从不同的随机起点各爬一次，留下其中最好的终点。",
  "family": "局部搜索",
  "tasks": [
    "continuous",
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "随机重启",
    "random restart",
    "multi-start"
  ],
  "principle": [
    {
      "title": "把一次爬山当成一个样本",
      "paragraphs": [
        "单次爬山的终点由起点和邻域决定。重启不改变邻域，只改变起点：每次独立抽一个初始解，爬到它的局部最优，和历史上最好的终点比。全程仍然拒绝一切变差移动。",
        "若每个起点落入全局最优这个吸引域的概率是 p，那么 r 次独立重启仍然错过的概率是 $(1-p)^r$。p 很小的时候，重启次数要按这个指数去加，而不是加个两三次就停。"
      ],
      "formula": {
        "tex": "P(\\text{全部错过})=(1-p)^{r}",
        "caption": "p 是一次随机起点爬进全局最优吸引域的概率，r 是重启次数。"
      }
    },
    {
      "title": "起点要真的随机",
      "paragraphs": [
        "旅行商若每次都从最近邻出发，重启没有意义，因为构造是确定的，终点也是同一个。要么打乱初始排列，要么换最近邻的出发城市，而且局部搜索要允许走到不同的 2-opt 最优。",
        "连续问题里，起点要铺开在整个搜索盒里。都挤在原点附近，重启只是在同一个碗里反复爬。也可以把上一次的终点稍微扰动后再爬，那已经是迭代局部搜索，不再是独立重启。"
      ]
    },
    {
      "title": "预算怎么分",
      "paragraphs": [
        "总评价次数固定时，重启次数和每次爬山的彻底程度互相挤占。邻域很平滑、局部最优很少，把次数留给一次最陡爬山。局部最优很多、每次爬山又很快，就多重启。示例对 12 条随机回路各做彻底的 2-opt，再取最短的一条。"
      ]
    }
  ],
  "pros": [
    "不引入温度、禁忌表或种群，就能把单次爬山的运气平均掉。",
    "每次重启互相独立，很容易并行。",
    "给更复杂的算法提供一个必须打过的多起点基线。"
  ],
  "cons": [
    "吸引域极窄时，靠增加重启来撞上它，评价次数会非常多。",
    "各次搜索不共享任何信息，前几次白爬的结构后面用不上。"
  ],
  "pitfalls": [
    {
      "title": "重启了但起点几乎一样",
      "detail": "只给初始回路交换两个城市，多半还落在同一个 2-opt 吸引域里。起点之间的距离要够大。"
    },
    {
      "title": "一次没爬完就换起点",
      "detail": "中途截断的爬山还不是局部最优。拿它和彻底爬完的结果比，会低估重启的价值，也会高估别的元启发式。"
    }
  ],
  "knobs": [
    {
      "name": "重启次数",
      "hint": "按总评价预算反推。先量一次爬山要多少次邻域评估。"
    },
    {
      "name": "起点分布",
      "hint": "组合问题用均匀随机排列；连续问题用搜索盒上的均匀或拉丁超立方。"
    }
  ],
  "python": [
    {
      "filename": "random_restart.py",
      "caption": "同一套 2-opt，从 12 条随机回路各自爬到局部最优，输出其中最短的长度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\nbest = min(tour_len(two_opt(list(rng.permutation(n)))) for _ in range(12))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "hill-climbing",
    "iterated-local-search",
    "grasp"
  ],
  "sources": [
    "Russell, S., Norvig, P. Artificial Intelligence: A Modern Approach. 随机重启爬山是局部搜索的标准基线。"
  ]
},
{
  "id": "simulated-annealing",
  "name": "模拟退火",
  "nameEn": "Simulated Annealing",
  "summary": "变好的新解一律接受；变差的新解按能量差和当前温度，以 Metropolis 概率接受。",
  "family": "局部搜索",
  "tasks": [
    "continuous",
    "combinatorial",
    "routing",
    "scheduling",
    "packing"
  ],
  "libraries": [
    "SciPy dual_annealing",
    "纯 NumPy"
  ],
  "aliases": [
    "模拟退火",
    "SA",
    "Metropolis",
    "退火"
  ],
  "principle": [
    {
      "title": "只看能量差的接受概率",
      "paragraphs": [
        "新解更好，能量差为负，一定接受。新解更差 $\\Delta E>0$ 时，接受概率是 $\\exp(-\\Delta E/T)$。温度高，这个概率接近 1，搜索几乎在邻域里随机走；温度低，只有很小的变差进得来，行为退回爬山。",
        "概率只依赖能量差，不依赖解的绝对好坏，也不依赖这条差解已经连续出现了几次。实现时对 $\\Delta E/T$ 要设上限，否则温度极低时指数下溢，比较本身变成噪声。"
      ],
      "formula": {
        "tex": "P(\\mathrm{accept})=\\begin{cases}1 & \\Delta E \\le 0 \\\\ \\exp(-\\Delta E/T) & \\Delta E>0\\end{cases}",
        "caption": "Metropolis 准则。T 是当前温度，和目标函数用同一单位。"
      }
    },
    {
      "title": "温度表比邻域更常被设错",
      "paragraphs": [
        "几何降温 $T \\leftarrow \\alpha T$ 最常见，$\\alpha$ 在 0.95 到 0.995 之间。每个温度上要做足够多的邻域移动，链才混得开；只移动一次就降温，退火这个名字是空的。",
        "初温应让早期绝大多数变差移动都被接受，可以用一组随机移动的能量差的分位数来定。终温要低到几乎只接受改进。理论上对数降温才有全局收敛保证，慢到不能用；实用的几何表是启发式。"
      ]
    },
    {
      "title": "连续和组合是同一条准则",
      "paragraphs": [
        "组合问题的邻居来自交换、插入或 2-opt。连续问题的邻居来自高斯扰动或单纯形步，SciPy 的 dual_annealing 用的是广义模拟退火，提案分布是访问分布而不是固定高斯。接受准则仍是温度化的。",
        "示例在 10 个城市的回路上做随机 2-opt，几何降温。它允许暂时变长，所以能离开单次爬山停住的那条回路。"
      ],
      "steps": [
        "定初始回路、初始温度和邻域。",
        "产生一个邻居，按 Metropolis 准则接受或拒绝。",
        "在这个温度上重复多次。",
        "按几何因子降温，直到温度或评价次数用尽。"
      ]
    }
  ],
  "pros": [
    "只多一个温度，就能让爬山离开局部最优。",
    "同一套代码能用于连续、排列、装箱和调度，换的是邻域。",
    "接受概率有明确的物理来源，参数至少说得清含义。"
  ],
  "cons": [
    "几何降温没有实用的全局最优保证，结果依赖温度表。",
    "目标函数的尺度一变，原来的温度就全错了，必须跟着缩放。"
  ],
  "pitfalls": [
    {
      "title": "温度和目标不是一个单位",
      "detail": "距离是几十、温度却从 1 开始，变差移动的接受概率要么全是 1，要么全是 0。先看随机移动的典型能量差。"
    },
    {
      "title": "每个温度只试一次",
      "detail": "降温因子再精细，内循环太短也只是一条随机轨迹。先固定温度看接受率，再决定内循环长度。"
    }
  ],
  "knobs": [
    {
      "name": "初温与终温",
      "hint": "初温对应早期接受率，终温对应后期几乎不再接受变差。"
    },
    {
      "name": "降温因子",
      "hint": "越接近 1 越慢。预算不够时，先保证高温段真正在探索。"
    },
    {
      "name": "邻域大小",
      "hint": "一次 2-opt 反转太长的段，能量差会大到低温下永远被拒绝。"
    }
  ],
  "python": [
    {
      "filename": "simulated_annealing.py",
      "caption": "从最近邻出发，随机 2-opt 邻域配合几何降温。变差移动按 Metropolis 概率接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = tour_len(tour)\nbest = cur\ntemperature = 0.4\nfor _ in range(3000):\n    cand = move(tour)\n    value = tour_len(cand)\n    delta = value - cur\n    if delta <= 0 or rng.random() < np.exp(-delta / max(temperature, 1e-9)):\n        tour, cur = cand, value\n        if cur < best:\n            best = cur\n    temperature *= 0.997\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "threshold-accepting",
    "demon",
    "late-acceptance"
  ],
  "sources": [
    "Kirkpatrick, S., Gelatt, C. D., Vecchi, M. P. Optimization by simulated annealing. Science, 1983."
  ]
},
{
  "id": "threshold-accepting",
  "name": "阈值接受",
  "nameEn": "Threshold Accepting",
  "summary": "去掉退火里的随机数：变差只要不超过当前阈值就接受，阈值再单调下降。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "阈值接受",
    "TA",
    "threshold accepting"
  ],
  "principle": [
    {
      "title": "用硬阈值代替 Metropolis",
      "paragraphs": [
        "阈值接受和模拟退火走同一个邻域，差别只在接受。退火对变差 $\\Delta E$ 扔一枚概率为 $\\exp(-\\Delta E/T)$ 的硬币；阈值接受问的是 $\\Delta E$ 是否小于当前阈值 $T$。小于就接受，否则拒绝，没有随机数。",
        "阈值和温度一样要下降。早期 $T$ 大，相当差的邻居也能进；后期 $T$ 接近 0，算法变回爬山。Dueck 和 Scheuer 用它减少退火里大量的指数和随机数，在同样的邻域上常常得到相近的解。"
      ],
      "formula": {
        "tex": "\\mathrm{accept}\\iff f(y) - f(x) < T",
        "caption": "T 是阈值，不是概率。下降的方式可以是线性的，也可以是阶梯式的。"
      }
    },
    {
      "title": "阈值的单位就是目标的单位",
      "paragraphs": [
        "回路长度在 3 附近，阈值却从 10 开始，前半程等于来者不拒。阈值从 0.01 开始，又几乎从第一步就是爬山。定阈值的实用办法是看随机邻域移动的能量差分布，让初始阈值盖住该分布的某个分位数。",
        "阈值下降太快时，搜索还没走出出发点就只剩改进移动。下降太慢，预算都花在高温式的随机游走上。它没有退火那种「偶尔接受很大变差」的长尾，大的恶化一旦超过阈值就绝无可能。"
      ]
    },
    {
      "title": "和记录更新、大洪水是一家",
      "paragraphs": [
        "这三者都来自 Dueck 一脉，都是确定性的接受准则。阈值接受拿「比当前解差多少」作比较；记录更新拿「比历史最好差多少」；大洪水拿「是否还低于一条下降的水位」。邻域可以完全一样。",
        "示例仍用随机 2-opt。阈值从 0.25 线性降到 0，所以早期允许明显绕路，后期只收改进。"
      ]
    }
  ],
  "pros": [
    "接受决定是确定的，同一邻域序列可以复现，便于调试。",
    "少掉指数运算，内循环比经典退火便宜。",
    "和退火一样，只换邻域就能用到别的组合问题。"
  ],
  "cons": [
    "失去退火的长尾后，比阈值更大的跳跃一次都不会发生。",
    "阈值表同样要随目标函数的尺度重设。"
  ],
  "pitfalls": [
    {
      "title": "把阈值当成温度去套指数",
      "detail": "阈值接受里没有概率。把 T 同时放进指数又当成硬门槛，就成了一个说不清的第三方算法。"
    },
    {
      "title": "阈值不下降",
      "detail": "固定阈值是在允许一条恒定的恶化带，不会逐渐收束到局部最优。"
    }
  ],
  "knobs": [
    {
      "name": "初始阈值",
      "hint": "用随机移动能量差的分位数来定，不要拍一个和目标无关的常数。"
    },
    {
      "name": "下降方式",
      "hint": "线性简单；阶梯式方便在每一档上做满内循环。"
    }
  ],
  "python": [
    {
      "filename": "threshold_accepting.py",
      "caption": "随机 2-opt。新回路只要没有比当前差过阈值就接受，阈值线性降到 0。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\nsteps = 3000\nfor step in range(steps):\n    threshold = 0.25 * (1 - step / steps)\n    cand = move(tour)\n    value = tour_len(cand)\n    if value - cur < threshold:\n        tour, cur = cand, value\n        if cur < best:\n            best = cur\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "simulated-annealing",
    "record-to-record",
    "great-deluge"
  ],
  "sources": [
    "Dueck, G., Scheuer, T. Threshold accepting: a general purpose optimization algorithm appearing superior to simulated annealing. Journal of Computational Physics, 1990."
  ]
},
{
  "id": "record-to-record",
  "name": "纪录更新旅行",
  "nameEn": "Record-to-Record Travel",
  "summary": "接受准则不看当前解，而看离历史最好纪录还有多远。没超出偏差带就走。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "纪录更新",
    "record-to-record",
    "RRT"
  ],
  "principle": [
    {
      "title": "偏差带挂在纪录上",
      "paragraphs": [
        "纪录是到目前为止见过的最好目标值。一个邻居只要差于纪录不超过偏差 $D$，就接受，哪怕它比当前解差一截。当前解很差时，这条规则比「只和当前比」更严；当前解已经接近纪录时，它仍允许在纪录上方一条窄带里游走。",
        "偏差可以是绝对的，也可以是纪录的一个比例，例如 $0.05$ 倍纪录。比例形式在目标尺度变化时稍微稳一点。纪录一旦被刷新，整条偏差带跟着下移，以前允许的坏解不再允许。"
      ],
      "formula": {
        "tex": "\\mathrm{accept}\\iff f(y) < R + D",
        "caption": "R 是历史最好值。D 是允许高出纪录的偏差，Dueck 用过绝对值和相对值两种。"
      }
    },
    {
      "title": "它不是多起点",
      "paragraphs": [
        "名字里的 travel 指沿着邻域一直走，不是重启。搜索始终只有一条当前回路。能跳出局部最优，是因为局部最优只要还落在纪录的偏差带里，变差邻居就仍然合法。",
        "偏差太大，带内几乎任何移动都收，纪录迟迟不更新。偏差太小，又退化为只接受接近最优的改进。组合问题里常用目标的几个百分点作起点，再按预算收紧。"
      ]
    },
    {
      "title": "和阈值接受的差别",
      "paragraphs": [
        "阈值接受的门槛跟着当前解走，所以你爬到一个很差的区域后，门槛也变得很差，还可能继续变差。纪录更新的门槛只跟着历史最好走，差区域里能接受的上浮更小。",
        "示例用纪录的 5% 作为偏差，邻域仍是随机 2-opt。刷新纪录时把最好回路留下来。"
      ]
    }
  ],
  "pros": [
    "门槛由历史最好锚定，不会在差区域里越走越松。",
    "没有随机接受，行为比退火好复现。",
    "偏差用相对值时，换一个距离单位不必重调温度。"
  ],
  "cons": [
    "偏差是唯一的探索旋钮，设小了就完全不接受恶化。",
    "纪录若在很早被一个运气很好的解占住，偏差带会突然收紧。"
  ],
  "pitfalls": [
    {
      "title": "偏差用了当前解而不是纪录",
      "detail": "那就退回阈值接受或爬山。纪录更新的关键是 R 不随当前恶化而上升。"
    },
    {
      "title": "只在刷新纪录时才移动",
      "detail": "偏差带里那些比纪录差、但仍然可接受的解，正是用来离开局部最优的。全部拒绝等于偏差为零。"
    }
  ],
  "knobs": [
    {
      "name": "相对偏差",
      "hint": "0.01 到 0.1 是旅行商上常见的起点。太大时纪录不更新。"
    },
    {
      "name": "是否收紧偏差",
      "hint": "可以随迭代把比例减小，后期更接近爬山。"
    }
  ],
  "python": [
    {
      "filename": "record_to_record.py",
      "caption": "只要新回路不超过历史最短的 5%，就接受。最短纪录被刷新时偏差带一起下移。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = record = tour_len(tour)\nfor _ in range(3000):\n    cand = move(tour)\n    value = tour_len(cand)\n    if value < record * 1.05:\n        tour, cur = cand, value\n        if cur < record:\n            record = cur\nprint(\"best\", round(record, 6))\n"
    }
  ],
  "related": [
    "threshold-accepting",
    "great-deluge",
    "simulated-annealing"
  ],
  "sources": [
    "Dueck, G. New optimization heuristics: the great deluge algorithm and the record-to-record travel. Journal of Computational Physics, 1993."
  ]
},
{
  "id": "great-deluge",
  "name": "大洪水算法",
  "nameEn": "Great Deluge",
  "summary": "设一条不断下降的水位，只接受还淹在水面以下的新解，用来代替温度。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "大洪水",
    "great deluge",
    "GDA"
  ],
  "principle": [
    {
      "title": "水位代替温度",
      "paragraphs": [
        "想象人在涨水的高地上往高处走，这里把目标改成越小越好，所以是水位往下退、人只能站在水面以下。新解的目标只要还低于当前水位就接受，不管它比当前解好还是差。",
        "水位从初始解的目标值起步，每步下降一个固定的雨量。当前解因为接受了改进而明显低于水位时，水位和当前解之间的空隙就允许一定程度的变差。空隙被后来的下降填满以后，只剩改进还能通过。"
      ],
      "formula": {
        "tex": "\\mathrm{accept}\\iff f(y) < L, \\qquad L \\leftarrow L - \\Delta L",
        "caption": "L 是水位。雨量 ΔL 决定收紧的速度，Dueck 建议按想下降的总量除以迭代次数来设。"
      }
    },
    {
      "title": "雨量是唯一要紧的参数",
      "paragraphs": [
        "雨量太大，水位很快落到当前解下面，之后邻居全被拒绝，搜索冻住。雨量太小，水位一直松，和随机游走差不多。一个实用的设法令水位在预算结束时降到一个你认为合理的目标值，例如初始长度的某个比例。",
        "和阈值接受不同，大洪水的门槛不跟随当前解的每一次起伏，它几乎是按时间表单向下移。中途一个很好的改进不会把水位一下子拉低，探索空隙还在。"
      ]
    },
    {
      "title": "冻住以后要认账",
      "paragraphs": [
        "若所有邻居都高于水位，算法会在原地空转直到迭代结束。这不是实现错误。可以把雨量调小，或者在连续拒绝很多次后把水位抬回当前解，那已经是后来的变体，示例里保持原始规则。",
        "示例从最近邻出发，水位从初始长度线性降到它的 70%。邻域是随机 2-opt。"
      ]
    }
  ],
  "pros": [
    "参数主要是雨量，比退火的初温、终温和衰减更好解释。",
    "接受规则是确定性的。",
    "在路线和排班问题上，作为退火的替代经常够用。"
  ],
  "cons": [
    "水位降穿可行的目标值后，搜索会完全停住。",
    "雨量和目标的尺度绑在一起，换实例通常要重算。"
  ],
  "pitfalls": [
    {
      "title": "水位初始就低于起点",
      "detail": "第一步起所有邻居都被拒绝。水位至少要从初始目标开始。"
    },
    {
      "title": "改进之后把水位改成当前值",
      "detail": "空隙立刻消失，变差移动再也不可能，算法退化成爬山。"
    }
  ],
  "knobs": [
    {
      "name": "雨量",
      "hint": "用（初始水位 − 目标水位）/ 迭代次数。目标水位不要低于你根本达不到的长度。"
    },
    {
      "name": "邻域",
      "hint": "和退火相同。水位再合理，邻域不连通也走不远。"
    }
  ],
  "python": [
    {
      "filename": "great_deluge.py",
      "caption": "水位从初始回路长度降到它的 70%。只有低于水位的 2-opt 邻居才会被接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\nlevel = cur\nsteps = 3000\nrain = (cur - 0.7 * cur) / steps\nfor _ in range(steps):\n    cand = move(tour)\n    value = tour_len(cand)\n    if value < level:\n        tour, cur = cand, value\n        if cur < best:\n            best = cur\n    level -= rain\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "record-to-record",
    "threshold-accepting",
    "simulated-annealing"
  ],
  "sources": [
    "Dueck, G. New optimization heuristics: the great deluge algorithm and the record-to-record travel. Journal of Computational Physics, 1993."
  ]
},
{
  "id": "late-acceptance",
  "name": "延迟接受爬山",
  "nameEn": "Late Acceptance Hill Climbing",
  "summary": "不和当前解比，而和 L 步之前的目标值比。比那段历史好就接受，再用当前值覆盖那段记忆。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "延迟接受",
    "LAHC",
    "late acceptance"
  ],
  "principle": [
    {
      "title": "用一条定长的历史代替阈值",
      "paragraphs": [
        "准备一个长度 L 的列表，一开始每个格子都填初始目标值。第 v 步的新解，只要不差于当前解，或者不差于列表第 $v \\bmod L$ 格里的旧值，就接受。接受与否决定之后，用现在这条解的目标值覆盖那一格。",
        "列表里早期较松的值会在 L 步之后才被换掉。因此一个已经爬高的当前解，仍可能接受一个比当前差、但比 L 步前好的邻居。延迟就来自这里，不需要温度。"
      ],
      "formula": {
        "tex": "\\mathrm{accept}\\iff f(y) \\le f(x) \\ \\mathrm{or}\\ f(y) \\le C[v \\bmod L]",
        "caption": "接受之后，无论是否移动，都把 C[v mod L] 写成当前解的目标值。"
      }
    },
    {
      "title": "L 就是记忆有多长",
      "paragraphs": [
        "L = 1 时，比的几乎就是刚刚的自己，行为和爬山接近。L 很大时，列表里长期留着较差的历史值，变差移动很容易通过，探索更强，收敛更慢。Burke 和 Bykov 在排班问题上把 L 当作唯一要调的参数。",
        "列表里存的是目标值，不是解本身。内存是 O(L)，和问题规模无关。这使它在邻域评估很贵的排班和路线问题上很好接：评估一次邻居的代码不用改，只改接受那一行。"
      ]
    },
    {
      "title": "和退火的位置",
      "paragraphs": [
        "延迟接受没有「差得越多概率越小」的梯度，只问有没有好过某段历史。差得离谱但刚好低于 L 步前的一个坏值，也会被接受。这是它简单的代价。",
        "示例 L = 20，随机 2-opt，迭代三千次。最终打印历史最短，而不是列表里的某个旧值。"
      ]
    }
  ],
  "pros": [
    "只有列表长度一个算法参数。",
    "不计算指数，接受规则是几次比较。",
    "很容易套到已经写好邻域的爬山代码上。"
  ],
  "cons": [
    "对「差多少」不敏感，只要低于历史格子就一视同仁。",
    "L 和问题尺度没有对应关系，仍要试。"
  ],
  "pitfalls": [
    {
      "title": "覆盖列表的时机错了",
      "detail": "应写入接受决定之后的当前目标。把被拒绝的候选写进去，历史会被坏解污染。"
    },
    {
      "title": "L 取 0 或忘记初始化",
      "detail": "列表要用初始目标填满。留着 0 会让任何正长度的回路都被拒绝或被错误接受。"
    }
  ],
  "knobs": [
    {
      "name": "列表长度 L",
      "hint": "从十到几百。评估很贵时先用小 L，它更接近爬山。"
    },
    {
      "name": "是否同时要求不差于当前",
      "hint": "原始规则是「优于当前或优于历史格子」。只保留后一半会更松。"
    }
  ],
  "python": [
    {
      "filename": "late_acceptance.py",
      "caption": "长度 20 的历史列表。新回路不差于当前，或不差于 L 步前的记录，就接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\nmemory = [cur] * 20\nfor step in range(3000):\n    cand = move(tour)\n    value = tour_len(cand)\n    if value <= cur or value <= memory[step % 20]:\n        tour, cur = cand, value\n        if cur < best:\n            best = cur\n    memory[step % 20] = cur\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "hill-climbing",
    "simulated-annealing",
    "threshold-accepting"
  ],
  "sources": [
    "Burke, E. K., Bykov, Y. The late acceptance hill-climbing heuristic. European Journal of Operational Research, 2017."
  ]
},
{
  "id": "tabu-search",
  "name": "禁忌搜索",
  "nameEn": "Tabu Search",
  "summary": "允许变差，但把刚做过的动作禁一段时间，免得立刻走回去。破禁只发生在刷新全局最好的时候。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling",
    "packing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "禁忌",
    "tabu",
    "TS"
  ],
  "principle": [
    {
      "title": "禁的是动作，不是解",
      "paragraphs": [
        "禁忌表记录最近若干步做过的属性，例如「交换了城市 a 和 b」或「删掉了某条边」。这些属性在禁忌期内不能再被使用，即使对应的邻居更差也不作为普通候选。这样搜索不会在两个解之间来回抖动。",
        "特赦准则打破禁忌：如果一个被禁的动作能刷新全局最好，仍然接受。禁忌是为了离开当前区域，不是为了错过更好的解。表的长度叫禁忌期，太短等于没有记忆，太长会把唯一的出路也封死。"
      ],
      "formula": {
        "tex": "\\text{选择 } y \\in N(x)\\setminus T, \\text{ 除非 } f(y) < f(x^{\\star})",
        "caption": "T 是禁忌动作的集合。x* 是到目前为止的最好解，优于它就可以特赦。"
      }
    },
    {
      "title": "每一步通常走最好的合法邻居",
      "paragraphs": [
        "经典禁忌搜索不是随机抽一个邻居，而是在候选表里挑最好的那个非禁忌移动，哪怕它比当前差。候选表可以是整个邻域，也可以是随机抽出来的一个子集。子集小，速度快，但可能漏掉该走的那一步。",
        "属性的设计比禁忌期更影响对错。禁「整条回路」几乎不会命中，因为回路不会原样回来；禁「刚刚加入的边」才会挡住回头路。属性太粗，会把大量无关的好移动一起禁掉。"
      ]
    },
    {
      "title": "和退火怎么选",
      "paragraphs": [
        "退火用概率消化变差，禁忌用记忆消化回头。邻域评估便宜、想沿一条确定的轨迹往下压时，禁忌往往更好调。评估极贵、只能零星抽样时，退火或延迟接受更省。",
        "示例用交换两个城市的邻域。每次从 24 个随机交换里挑最好的非禁忌交换，禁忌期为 6。能刷新最短回路的交换允许破禁。"
      ],
      "steps": [
        "从当前回路生成一组候选交换。",
        "丢掉禁忌期内的交换，除非它刷新全局最短。",
        "执行候选里最短的那一个，并把该交换记入禁忌表。",
        "过期的禁忌删除，直到预算用完。"
      ]
    }
  ],
  "pros": [
    "用记忆而不是温度阻止回头，轨迹比较好解释。",
    "特赦保证不会因为禁忌错过新的最好解。",
    "调度、路线、图划分上都有很成熟的属性设计。"
  ],
  "cons": [
    "禁忌属性要针对邻域来设计，换问题就不能照搬表。",
    "每步若扫描完整邻域，代价比随机抽样的退火高。"
  ],
  "pitfalls": [
    {
      "title": "禁忌期用步数但忘记删除",
      "detail": "表只进不出，后期所有交换都被禁，搜索冻住。要用「禁到第几步」而不是永久集合。"
    },
    {
      "title": "把整个解哈希进表",
      "detail": "排列问题里原样重复的解很少，这种表几乎不起作用，回头的是边和交换。"
    }
  ],
  "knobs": [
    {
      "name": "禁忌期",
      "hint": "常从 5 到 20 试，或随问题规模取一个小的倍数。"
    },
    {
      "name": "候选表大小",
      "hint": "随机候选越少越快，也越容易错过最好的合法移动。"
    },
    {
      "name": "特赦",
      "hint": "至少保留「刷新全局最好」。还可以对长期没动过的属性减罚。"
    }
  ],
  "python": [
    {
      "filename": "tabu_search.py",
      "caption": "交换两个位置。24 个候选里选最好的非禁忌交换，禁忌期 6 步，刷新全局最短可以破禁。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\nbest_tour = tour[:]\ntabu_until = {}\ntenure = 6\nfor step in range(800):\n    cands = []\n    for _ in range(24):\n        a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n        cand = tour[:]\n        cand[a], cand[b] = cand[b], cand[a]\n        key = tuple(sorted((tour[a], tour[b])))\n        value = tour_len(cand)\n        banned = tabu_until.get(key, -1) > step and value >= best - 1e-12\n        if not banned:\n            cands.append((value, cand, key))\n    if not cands:\n        continue\n    value, tour, key = min(cands, key=lambda item: item[0])\n    cur = value\n    tabu_until[key] = step + tenure\n    if cur < best:\n        best = cur\n        best_tour = tour[:]\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "hill-climbing",
    "simulated-annealing",
    "guided-local-search"
  ],
  "sources": [
    "Glover, F. Tabu search—part I. ORSA Journal on Computing, 1989."
  ]
},
{
  "id": "demon",
  "name": "恶魔算法",
  "nameEn": "Demon Algorithm",
  "summary": "用一个携带能量的恶魔批准变差移动：变差从恶魔的能量里扣，改进则把能量交给恶魔。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "continuous",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "恶魔算法",
    "demon",
    "微正则蒙特卡洛"
  ],
  "principle": [
    {
      "title": "能量守恒式的接受",
      "paragraphs": [
        "Creutz 的微正则蒙特卡洛不设温度。系统旁边有一个恶魔，带着非负能量 D。邻居变差 $\\Delta E$ 时，只有 $\\Delta E < D$ 才接受，接受后 $D \\leftarrow D - \\Delta E$。邻居变好时 $\\Delta E < 0$，一定接受，恶魔获得释放出来的能量。",
        "于是总能量大致守住：系统变差，恶魔变穷；系统变好，恶魔变富，下一步就更有能力接受一次变差。它不需要计算指数。原始形式用来抽样，并不主动把系统推向低能。"
      ],
      "formula": {
        "tex": "\\mathrm{accept}\\iff \\Delta E < D, \\qquad D \\leftarrow D - \\Delta E",
        "caption": "D 保持非负。ΔE 为负时恶魔能量增加。"
      }
    },
    {
      "title": "优化时要慢慢抽走能量",
      "paragraphs": [
        "Wood 和 Downs 把恶魔改成优化算法：在上述接受之后，再把 D 乘上一个小于 1 的因子，或者给 D 加一个下降的上界。能量被慢慢抽走，恶魔越来越穷，后期再也批准不了大的变差，搜索收束到低能区域。",
        "这和退火的降温是同一意图，机制不同。退火改的是接受概率的斜率，恶魔改的是一个能量账户的余额。账户偶然变富时，仍然可以一下子接受较大的变差。"
      ]
    },
    {
      "title": "示例里的账户",
      "paragraphs": [
        "初始恶魔能量取一个小的正数，每接受一次就按能量差更新，然后再乘 0.998。能量不允许为负。邻域是随机 2-opt。这样既能在前半段离开最近邻的局部结构，又会在账户枯竭后停在较短的回路上。"
      ]
    }
  ],
  "pros": [
    "接受决定是一次比较，没有指数。",
    "恶魔账户偶然变富时，能跳出比固定阈值更大的坑。",
    "和退火共用邻域，便于直接对照。"
  ],
  "cons": [
    "不把能量抽走的话，它在抽样而不是在优化。",
    "抽走的速度和初始能量仍然要按目标尺度来设。"
  ],
  "pitfalls": [
    {
      "title": "允许恶魔能量为负",
      "detail": "能量为负时，连改进移动的账都对不上，后面的接受会乱。变差大于余额就应该拒绝。"
    },
    {
      "title": "只抽能量、不把改进加给恶魔",
      "detail": "账户只会单调变穷，一次改善带来的探索能力被扔掉了。"
    }
  ],
  "knobs": [
    {
      "name": "初始能量",
      "hint": "大约是你愿意在一开始接受的最大变差。"
    },
    {
      "name": "抽能因子",
      "hint": "越接近 1，账户掉得越慢。太小会立刻退化为爬山。"
    }
  ],
  "python": [
    {
      "filename": "demon.py",
      "caption": "恶魔能量够付能量差才接受 2-opt。改进会把能量交回恶魔，每步再把账户乘上 0.998。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef move(tour):\n    i, k = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\ndemon_energy = 0.08\nfor _ in range(3000):\n    cand = move(tour)\n    value = tour_len(cand)\n    delta = value - cur\n    if delta < demon_energy:\n        tour, cur = cand, value\n        demon_energy -= delta\n        if cur < best:\n            best = cur\n    demon_energy = max(0.0, demon_energy * 0.998)\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "simulated-annealing",
    "threshold-accepting",
    "hill-climbing"
  ],
  "sources": [
    "Creutz, M. Microcanonical Monte Carlo simulation. Physical Review Letters, 1983.",
    "Wood, I. A., Downs, T. Demon algorithms and their application to optimization problems. IEEE International Joint Conference on Neural Networks, 1998."
  ]
},
{
  "id": "extremal-optimization",
  "name": "极值优化",
  "nameEn": "Extremal Optimization",
  "summary": "给解的每个局部成分打分，优先改掉最差的那个，用幂律而不是总是改最差来避免死板。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "极值优化",
    "EO",
    "extremal optimization"
  ],
  "principle": [
    {
      "title": "对成分排序，而不是对解排序",
      "paragraphs": [
        "解被拆成若干成分。旅行商里一个成分是一座城市，它的局部代价是前后两条边的长度之和。自旋玻璃里，成分是一个自旋和邻居不一致的程度。每一步只挑成分，不挑整个邻域里的最好解。",
        "总是修改最差成分会很快僵住：最差的那个来回被改，其他结构不动。Bak–Sneppen 模型用的是幂律，排第 k 差的成分被选中的概率正比于 $k^{-\\tau}$。$\\tau$ 大，几乎总是改最差；$\\tau$ 接近 1，较差的一批都有机会。"
      ],
      "formula": {
        "tex": "P(k) \\propto k^{-\\tau}",
        "caption": "k = 1 是当前最差的成分。τ 通常在 1.2 到 2 之间。"
      }
    },
    {
      "title": "选中之后怎么改",
      "paragraphs": [
        "选中的成分被换成一个随机的新状态，或换成对它自己最好的状态。旅行商里实用的做法是把这座城市从回路里摘掉，再插回使总长度最短的位置。这一步对这座城市是贪心的，对整条回路不是。",
        "因为被改的常常是差的城市，好的片段会留下来。这和遗传算法保留好积木、爬山保留整个好解都不一样。EO 没有种群，也没有温度。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "10 座城市，局部代价是相邻两边之和。按幂律 τ = 1.5 选一座城市，把它从回路中摘下，再插到增加长度最少的缺口。重复八百次，留下见过的最短回路。打印的是真实长度，不是局部代价。"
      ]
    }
  ],
  "pros": [
    "不需要种群和降温表，探索集中在差的成分上。",
    "对有清晰局部代价的问题（划分、自旋、路线）很自然。",
    "幂律一个参数就能从「总改最差」调到「差的都看看」。"
  ],
  "cons": [
    "局部代价定义错了，算法就在优化一个和目标无关的量。",
    "成分之间强耦合时，改最差的一个会立刻制造另一个最差。"
  ],
  "pitfalls": [
    {
      "title": "τ 设得过大",
      "detail": "只改最差成分，常常在两座城市之间来回插，其余路线冻结。把 τ 降到 1.5 附近再看。"
    },
    {
      "title": "局部代价和总目标不一致",
      "detail": "城市代价若只含一条边，插回去时优化的就不是回路长度。两边都要算进去。"
    }
  ],
  "knobs": [
    {
      "name": "τ",
      "hint": "1 附近很随机，越大越贪。先从 1.5 试。"
    },
    {
      "name": "替换方式",
      "hint": "随机重接探索强；插到对该城市最好的位置收敛快。"
    }
  ],
  "python": [
    {
      "filename": "extremal_optimization.py",
      "caption": "城市的局部代价是前后两条边。按 k 的 -1.5 次方抽样，把抽中的城市插到增加长度最少的位置。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ntour = nearest_neighbor(0)\nbest = tour_len(tour)\ntau = 1.5\nfor _ in range(800):\n    costs = [D[tour[i - 1], tour[i]] + D[tour[i], tour[(i + 1) % n]] for i in range(n)]\n    order = np.argsort(costs)[::-1]\n    rank = np.empty(n)\n    rank[order] = np.arange(1, n + 1)\n    prob = rank ** (-tau)\n    prob /= prob.sum()\n    pick = int(rng.choice(n, p=prob))\n    city = tour.pop(pick)\n    best_pos, best_extra = 0, 1e9\n    m = len(tour)\n    for i in range(m):\n        a, b = tour[i], tour[(i + 1) % m]\n        extra = D[a, city] + D[city, b] - D[a, b]\n        if extra < best_extra:\n            best_extra, best_pos = extra, i + 1\n    tour = tour[:best_pos] + [city] + tour[best_pos:]\n    value = tour_len(tour)\n    if value < best:\n        best = value\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "hill-climbing",
    "guided-local-search",
    "tabu-search"
  ],
  "sources": [
    "Boettcher, S., Percus, A. G. Optimization with extremal dynamics. Physical Review Letters, 2001."
  ]
},
{
  "id": "iterated-local-search",
  "name": "迭代局部搜索",
  "nameEn": "Iterated Local Search",
  "summary": "每次把局部最优稍加扰动，再重新爬到新的局部最优，只在这条局部最优之间做接受。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "迭代局部搜索",
    "ILS",
    "iterated local search"
  ],
  "principle": [
    {
      "title": "搜索发生在局部最优之间",
      "paragraphs": [
        "随机重启把每次爬山当成独立样本，上一次的终点全部丢掉。迭代局部搜索认为好的局部最优附近还有好的局部最优：先对当前局部最优做一个「踢一脚」式的扰动，再从扰动后的解重新跑局部搜索，然后决定要不要把新的局部最优当成下一次的起点。",
        "扰动必须够强，强到离开当前吸引域；又必须够弱，弱到不要把已经建好的结构全部打散。旅行商上常用双桥：切四刀，按非顺序的方式接回去，它不是任何一小段 2-opt 能立刻复原的。"
      ],
      "formula": {
        "tex": "x_{\\mathrm{next}} = \\mathrm{LocalSearch}(\\mathrm{Perturb}(x^{\\star}_{\\mathrm{local}}))",
        "caption": "接受准则作用在局部最优上，而不是作用在每一次邻域移动上。"
      }
    },
    {
      "title": "接受可以很简单",
      "paragraphs": [
        "最常见的是只接受更好的局部最优，这就是「迭代最好」。也可以在局部最优之间再套一层退火或阈值，允许暂时走到更差的局部最优。示例用前者，便于看清骨架。",
        "局部搜索本身要真正爬完。如果 2-opt 只做一轮就返回，扰动和重启的差别会变得很模糊。"
      ]
    },
    {
      "title": "双桥保持一条合法回路",
      "paragraphs": [
        "把回路切成四段 A、B、C、D，重接成 A、C、B、D。每座城市仍出现一次，所以它是合法扰动，不是随便打乱。示例在每次双桥之后重新做彻底的 2-opt，只有新的局部最优更短才替换当前回路。"
      ]
    }
  ],
  "pros": [
    "比随机重启更能利用已经找到的好片段。",
    "骨架只有扰动、局部搜索、接受三块，便于替换其中一块。",
    "在旅行商和排班上是很强的实用基线。"
  ],
  "cons": [
    "扰动强度没有通用值，太弱等于没踢动，太强等于重启。",
    "内层局部搜索很贵时，外层次数会很少。"
  ],
  "pitfalls": [
    {
      "title": "扰动用了内层邻域里的小动作",
      "detail": "只交换两个城市就叫扰动，2-opt 往往一步就走回去，迭代没有发生。"
    },
    {
      "title": "外层接受看的是扰动后、局部搜索前的值",
      "detail": "应比较两个局部最优。扰动本身通常是变差的，按它接受会把准则用错地方。"
    }
  ],
  "knobs": [
    {
      "name": "扰动强度",
      "hint": "双桥是固定强度；也可以随机做若干次互不重叠的段反转。"
    },
    {
      "name": "外层接受",
      "hint": "只接受改进最稳。允许变差时再引入温度，不要两个准则叠在同一步上。"
    }
  ],
  "python": [
    {
      "filename": "iterated_local_search.py",
      "caption": "2-opt 爬到局部最优后做一次双桥，再爬。只有新的局部最优更短才接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ndef double_bridge(tour):\n    a, b, c, d = sorted(int(v) for v in rng.choice(n, size=4, replace=False))\n    return tour[:a] + tour[c:d] + tour[b:c] + tour[a:b] + tour[d:]\n\ntour = two_opt(nearest_neighbor(0))\nbest = tour_len(tour)\nfor _ in range(30):\n    shaken = two_opt(double_bridge(tour))\n    value = tour_len(shaken)\n    if value + 1e-12 < best:\n        tour, best = shaken, value\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "random-restart",
    "variable-neighborhood",
    "two-opt"
  ],
  "sources": [
    "Lourenço, H. R., Martin, O. C., Stützle, T. Iterated local search. Handbook of Metaheuristics, 2003."
  ]
},
{
  "id": "variable-neighborhood",
  "name": "变邻域搜索",
  "nameEn": "Variable Neighborhood Search",
  "summary": "准备一套由小到大的邻域。小邻域里已经没有改进，就换到更大的邻域去踢，踢完再回到最小的邻域局部搜索。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "变邻域",
    "VNS",
    "VND",
    "variable neighborhood"
  ],
  "principle": [
    {
      "title": "一个局部最优是相对邻域而言的",
      "paragraphs": [
        "2-opt 的局部最优，换一个「把城市挪到别处」的邻域，可能立刻还有改进。变邻域搜索把这个事实写成算法：邻域 $N_1, N_2, \\ldots, N_k$ 由小到大。在 $N_1$ 里改进不了，就把 k 加一，到更大的邻域里随机取一个点，再回到 $N_1$ 做局部搜索。",
        "变邻域下降（VND）是确定性的内层：按顺序把每个邻域搜索到局部最优，任何一个邻域有改进就回到第一个。VNS 在此之外加了随机的抖动。示例做的是带抖动的 VNS，局部搜索用 2-opt。"
      ],
      "formula": {
        "tex": "k \\leftarrow 1; \\quad x' = \\mathrm{LocalSearch}(\\mathrm{Shake}(x, N_k)); \\quad k \\leftarrow 1 \\text{ 或 } k+1",
        "caption": "新的局部最优更好就把 k 拨回 1，否则试下一个更大的邻域。"
      }
    },
    {
      "title": "顺序不是随便排的",
      "paragraphs": [
        "小邻域放前面，是因为它们便宜、而且一旦还能改进就不必花大钱。大邻域放后面，用来离开小邻域的局部最优。把一个很贵的邻域放在第一个，每一步都在付最贵的代价。",
        "抖动要真的用到第 k 个邻域的结构。对所有 k 都做同一种随机交换，只是次数不同，那是在调扰动强度，还没利用不同邻域的形状。"
      ]
    },
    {
      "title": "示例的三层",
      "paragraphs": [
        "第一层交换两个城市，第二层反转一段路径，第三层把一座城市搬到另一个位置。每次抖动之后都用 2-opt 爬到局部最优。变好就把邻域序号拨回第一层，否则换下一个邻域。"
      ]
    }
  ],
  "pros": [
    "能系统地把多种邻域接在一起，而不是拍脑袋选一个。",
    "改进仍来自局部搜索，抖动只负责换盆地。",
    "由小到大的顺序把便宜的改进先做完。"
  ],
  "cons": [
    "邻域设计比参数更费事，设计错了换顺序也救不了。",
    "大邻域若评估很贵，k 上升之后每步都可能很慢。"
  ],
  "pitfalls": [
    {
      "title": "所有邻域其实生成同一种邻居",
      "detail": "交换、反转、搬迁若实现成了同一个切片，VNS 不会比单邻域爬山强。"
    },
    {
      "title": "一有改进却不把 k 拨回 1",
      "detail": "会一直停在贵的大邻域上，小邻域里新出现的改进被跳过。"
    }
  ],
  "knobs": [
    {
      "name": "邻域顺序",
      "hint": "便宜、改动小的在前。"
    },
    {
      "name": "每个邻域抖动几次",
      "hint": "k 越大可以连抖多次，但要保证局部搜索还爬得回来。"
    }
  ],
  "python": [
    {
      "filename": "variable_neighborhood.py",
      "caption": "交换、反转、搬迁三种抖动。每次抖动后用 2-opt 爬完，变好就回到最小的邻域。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ndef swap(tour):\n    a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    cand = tour[:]\n    cand[a], cand[b] = cand[b], cand[a]\n    return cand\n\ndef reverse_seg(tour):\n    a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    return tour[:a] + list(reversed(tour[a:b + 1])) + tour[b + 1:]\n\ndef relocate(tour):\n    a, b = (int(v) for v in rng.choice(n, size=2, replace=False))\n    cand = tour[:]\n    city = cand.pop(a)\n    cand.insert(b, city)\n    return cand\n\nshakes = [swap, reverse_seg, relocate]\ntour = two_opt(nearest_neighbor(0))\nbest = tour_len(tour)\nk = 0\nfor _ in range(60):\n    shaken = two_opt(shakes[k](tour))\n    value = tour_len(shaken)\n    if value + 1e-12 < best:\n        tour, best, k = shaken, value, 0\n    else:\n        k = (k + 1) % len(shakes)\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "iterated-local-search",
    "large-neighborhood",
    "hill-climbing"
  ],
  "sources": [
    "Mladenović, N., Hansen, P. Variable neighborhood search. Computers & Operations Research, 1997."
  ]
},
{
  "id": "large-neighborhood",
  "name": "大邻域搜索",
  "nameEn": "Large Neighborhood Search",
  "summary": "一次不改一小步，而是拆掉解的一大块，再用一个构造程序把这块重装回去。",
  "family": "局部搜索",
  "tasks": [
    "routing",
    "scheduling",
    "packing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "大邻域",
    "LNS",
    "large neighborhood",
    "Shaw"
  ],
  "principle": [
    {
      "title": "邻域由破坏和修复定义",
      "paragraphs": [
        "小邻域一次交换两座城市，评估便宜，但也走不远。大邻域把 q 座城市从回路里拿掉，剩下的部分保持不动，再把拿掉的城市按最便宜插入逐个装回去。邻居的个数是组合爆炸的，所以不枚举，只抽样「怎么破坏」并调用一次修复。",
        "Shaw 用相关度决定拆谁：离得近、原来在同一条路线上的客户一起拆，修复时才有机会把它们排得更顺。示例为了看清骨架，用均匀随机拆掉 3 座城市。"
      ],
      "formula": {
        "tex": "x' = \\mathrm{Repair}(\\mathrm{Destroy}(x, q))",
        "caption": "q 是一次拆掉的规模。只在修复后的完整解上和当前解比。"
      }
    },
    {
      "title": "修复程序决定邻域里有什么",
      "paragraphs": [
        "最便宜插入是贪心修复：每个被拆城市插到增加长度最少的缺口。它快，但短视。后悔值修复会看「最好的缺口比次好的缺口好多少」，优先安置选择最少的城市。修复越强，一次破坏就越贵，也越接近在这个子集上求最优。",
        "接受准则可以是只收改进，也可以外面包一层退火。大邻域本身不规定温度。示例只接受更短的回路。"
      ]
    },
    {
      "title": "和 2-opt 的分工",
      "paragraphs": [
        "2-opt 擅长拆交叉，不擅长把一段客户整体挪到回路的另一头。大邻域刚好相反。实用的路线算法常常先 2-opt 再 LNS，或者在修复之后再对整条回路做一次小邻域抛光。"
      ]
    }
  ],
  "pros": [
    "一步就能重组一大段解，不受 2-opt 局部最优的限制。",
    "破坏和修复可以按问题约束来写，容量、时间窗都能放进修复。",
    "只抽样邻域，不必枚举被拆子集的全部重排。"
  ],
  "cons": [
    "修复如果太弱，大邻域退化为一次糟糕的随机重建。",
    "一次迭代比交换邻居贵，预算要按修复次数而不是按代数来算。"
  ],
  "pitfalls": [
    {
      "title": "拆得太少",
      "detail": "只拆一座城市再插回去，就是搬迁邻居，没有用到大邻域。"
    },
    {
      "title": "拆完用随机顺序硬接",
      "detail": "那是在抽样很差的重建。至少要用插入代价，否则和随机重启差不多。"
    }
  ],
  "knobs": [
    {
      "name": "破坏规模 q",
      "hint": "太小走不远，太大等于重做整条回路。可从 10% 到 30% 试。"
    },
    {
      "name": "修复",
      "hint": "最便宜插入是基线。约束多时再换后悔值或精确求解一个小的子问题。"
    }
  ],
  "python": [
    {
      "filename": "large_neighborhood.py",
      "caption": "每次随机拆掉 3 座城市，按增加长度最少的位置插回去。只有整条回路更短才接受。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef cheapest(partial, city):\n    best, pos = 1e9, 1\n    m = len(partial)\n    for i in range(m):\n        a, b = partial[i], partial[(i + 1) % m]\n        extra = D[a, city] + D[city, b] - D[a, b]\n        if extra < best:\n            best, pos = extra, i + 1\n    return partial[:pos] + [city] + partial[pos:]\n\ntour = nearest_neighbor(0)\nbest = tour_len(tour)\nfor _ in range(200):\n    drop = set(int(v) for v in rng.choice(n, size=3, replace=False))\n    partial = [city for city in tour if city not in drop]\n    cand = partial\n    for city in drop:\n        cand = cheapest(cand, city)\n    value = tour_len(cand)\n    if value + 1e-12 < best:\n        tour, best = cand, value\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "alns",
    "variable-neighborhood",
    "insertion"
  ],
  "sources": [
    "Shaw, P. Using constraint programming and local search methods to solve vehicle routing problems. International Conference on Principles and Practice of Constraint Programming, 1998."
  ]
},
{
  "id": "alns",
  "name": "自适应大邻域搜索",
  "nameEn": "Adaptive Large Neighborhood Search",
  "summary": "准备好几个破坏算子和修复算子，谁最近做出过好解，下一轮就更常被抽到。",
  "family": "局部搜索",
  "tasks": [
    "routing",
    "scheduling",
    "packing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "自适应大邻域",
    "ALNS",
    "adaptive large neighborhood"
  ],
  "principle": [
    {
      "title": "算子带权重",
      "paragraphs": [
        "破坏可以是随机拆、拆掉最长的边所连的城市，修复可以是最便宜插入或按后悔值插入。ALNS 不固定用哪一对，而是给每个算子一个权重，按轮盘赌抽取。一轮结束后按结果打分：刷新全局最好得分最高，优于当前次之，仅被接受最低，被拒绝是零。",
        "权重用一个平滑更新 $w \\leftarrow \\rho w + (1-\\rho) s$。这样偶尔走运不会让一个算子永久垄断，长期没用的算子权重会掉下去。Ropke 和 Pisinger 在带时间窗的取送货问题上用的就是这套自适应。"
      ],
      "formula": {
        "tex": "w \\leftarrow \\rho w + (1-\\rho)\\, s",
        "caption": "s 是本轮得分，ρ 接近 1 时权重记得更久。"
      }
    },
    {
      "title": "外面通常包着退火",
      "paragraphs": [
        "大邻域一步的跳跃很大，只接受改进会浪费大量修复。标准 ALNS 用模拟退火决定是否从当前解走到新解，全局最好则始终保留。温度按几何降温。",
        "示例准备两种破坏：均匀随机，以及拆掉当前回路上最长边两端的城市之一再外加随机城市。修复都用最便宜插入，但第二种修复把被拆城市按「离剩余回路最远」优先插入。权重按上面的规则更新。"
      ]
    },
    {
      "title": "和普通 LNS 的差别",
      "paragraphs": [
        "LNS 的破坏和修复是写死的。实例一变，原来合适的规模可能就不合适。ALNS 让最近的得分决定接下来多用谁。算子本身仍然要人来设计，自适应不会发明新的破坏方式。"
      ]
    }
  ],
  "pros": [
    "一套代码里可以放进多个问题专用的破坏、修复，而不必事先选定。",
    "退火接受让一次没改进的大跳跃还有机会留下。",
    "是车辆路径问题上很强的实用框架。"
  ],
  "cons": [
    "算子太少时，自适应没有东西可适应，退化为普通 LNS。",
    "得分和衰减都是额外参数，设计不良时权重会抖。"
  ],
  "pitfalls": [
    {
      "title": "得分只看全局最好",
      "detail": "大多数轮次不得分，权重等于不更新。要给「优于当前」和「被接受」也记小分。"
    },
    {
      "title": "破坏算子输出的规模差太多",
      "detail": "一个总是拆掉一半，一个只拆一个，轮盘赌比的就不是同一类邻居。规模应先对齐。"
    }
  ],
  "knobs": [
    {
      "name": "得分等级",
      "hint": "常用 5、3、1 或类似的三档，拒绝为 0。"
    },
    {
      "name": "权重平滑 ρ",
      "hint": "0.7 到 0.9。太小则权重只反映上一轮。"
    },
    {
      "name": "温度",
      "hint": "和模拟退火同一套尺度问题，用初始回路长度的一个小比例当初温。"
    }
  ],
  "python": [
    {
      "filename": "alns.py",
      "caption": "两种破坏按权重抽取，最便宜插入修复，模拟退火决定是否接受，权重随得分更新。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef cheapest(partial, city):\n    best, pos = 1e9, 1\n    m = len(partial)\n    for i in range(m):\n        a, b = partial[i], partial[(i + 1) % m]\n        extra = D[a, city] + D[city, b] - D[a, b]\n        if extra < best:\n            best, pos = extra, i + 1\n    return partial[:pos] + [city] + partial[pos:]\n\ndef destroy_random(tour):\n    drop = list(int(v) for v in rng.choice(n, size=3, replace=False))\n    return [c for c in tour if c not in drop], drop\n\ndef destroy_long(tour):\n    edges = [(D[tour[i], tour[(i + 1) % n]], tour[i]) for i in range(n)]\n    edges.sort(reverse=True)\n    drop = []\n    for _, city in edges:\n        if city not in drop:\n            drop.append(city)\n        if len(drop) == 3:\n            break\n    return [c for c in tour if c not in drop], drop\n\ndef repair(partial, dropped):\n    cand = partial[:]\n    order = sorted(dropped, key=lambda c: -min(D[c, p] for p in partial))\n    for city in order:\n        cand = cheapest(cand, city)\n    return cand\n\ndestroys = [destroy_random, destroy_long]\nweight = np.ones(2)\ntour = nearest_neighbor(0)\ncur = best = tour_len(tour)\ntemperature = 0.2\nfor _ in range(180):\n    pick = int(rng.choice(2, p=weight / weight.sum()))\n    partial, dropped = destroys[pick](tour)\n    cand = repair(partial, dropped)\n    value = tour_len(cand)\n    score = 0\n    delta = value - cur\n    if delta <= 0 or rng.random() < np.exp(-delta / max(temperature, 1e-9)):\n        tour, cur = cand, value\n        score = 1\n        if cur < best:\n            best, score = cur, 3\n    weight[pick] = 0.8 * weight[pick] + 0.2 * score\n    temperature *= 0.985\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "large-neighborhood",
    "simulated-annealing",
    "grasp"
  ],
  "sources": [
    "Ropke, S., Pisinger, D. An adaptive large neighborhood search heuristic for the pickup and delivery problem with time windows. Transportation Science, 2006."
  ]
},
{
  "id": "grasp",
  "name": "贪心随机自适应搜索",
  "nameEn": "GRASP",
  "summary": "构造时不总取当前最好，而从一条接近最好的候选表里随机抽；构造完再局部搜索。多轮取最好。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "GRASP",
    "贪心随机自适应",
    "受限候选表",
    "RCL"
  ],
  "principle": [
    {
      "title": "受限候选表",
      "paragraphs": [
        "纯贪心每次把收益最好的元素固定下来，整次构造完全确定。GRASP 先算出本步所有可行元素的收益，设最好为 $c_{\\min}$、最差为 $c_{\\max}$，候选表只保留不超过 $c_{\\min} + \\alpha (c_{\\max}-c_{\\min})$ 的那些，再从里面均匀抽取。α = 0 就是贪心，α = 1 就是在全体可行元素里随机抽。",
        "「自适应」指收益每步按剩余元素重算，不是指 α 自己会学习。α 可以固定，也可以在若干档之间轮换，哪一档最近产生过好解就多用哪一档，那是 Reactive GRASP。"
      ],
      "formula": {
        "tex": "\\mathrm{RCL}=\\{e: c(e) \\le c_{\\min}+\\alpha(c_{\\max}-c_{\\min})\\}",
        "caption": "最小化问题时用这个不等式。α 控制贪心和随机之间的位置。"
      }
    },
    {
      "title": "构造之后必须局部搜索",
      "paragraphs": [
        "随机化的贪心仍然短视，单次构造通常不如再做一轮 2-opt。GRASP 的一轮等于「随机贪心构造 + 爬到局部最优」。轮与轮之间互不共享解，只保留历史最好，这一点像随机重启，但起点不是均匀随机，而是偏贪心的。",
        "示例在最近城市的意义上建受限候选表，α = 0.3，构造后做 2-opt。二十轮取最短。"
      ]
    },
    {
      "title": "和蚁群的差别",
      "paragraphs": [
        "蚁群的随机性来自信息素，信息素会跨轮积累。GRASP 默认不积累，每一轮都从头构造。它更简单，也更适合当作「有没有必要再上信息素」之前的基线。两者不要混成一个接受准则。"
      ]
    }
  ],
  "pros": [
    "比纯贪心有多样性，比均匀随机起点质量高。",
    "每轮独立，容易并行。",
    "α 的含义直观：0 是贪心，1 是随机。"
  ],
  "cons": [
    "没有跨轮记忆，好的局部结构不会留到下一轮的构造里。",
    "局部搜索很贵时，轮数上不去。"
  ],
  "pitfalls": [
    {
      "title": "α 固定成 0 还叫做 GRASP",
      "detail": "候选表里永远只有一个元素，随机部分不存在。"
    },
    {
      "title": "不做局部搜索",
      "detail": "原论文的算法包含改进阶段。只做随机贪心会明显偏弱，也不再是完整的 GRASP。"
    }
  ],
  "knobs": [
    {
      "name": "α",
      "hint": "0.05 到 0.3 常常偏贪心；路线问题可以试一个小网格。"
    },
    {
      "name": "轮数",
      "hint": "在总预算里和局部搜索的彻底程度对半分。"
    }
  ],
  "python": [
    {
      "filename": "grasp.py",
      "caption": "每步从接近最近的城市里随机挑下一站，α = 0.3。构造后做 2-opt，重复 20 轮。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ndef construct(alpha=0.3):\n    start = int(rng.integers(0, n))\n    tour = [start]\n    left = set(range(n))\n    left.remove(start)\n    while left:\n        costs = sorted((D[tour[-1], j], j) for j in left)\n        limit = costs[0][0] + alpha * (costs[-1][0] - costs[0][0])\n        rcl = [j for cost, j in costs if cost <= limit + 1e-12]\n        pick = int(rcl[int(rng.integers(0, len(rcl)))])\n        tour.append(pick)\n        left.remove(pick)\n    return tour\n\nbest = min(tour_len(two_opt(construct())) for _ in range(20))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "greedy",
    "random-restart",
    "aco"
  ],
  "sources": [
    "Feo, T. A., Resende, M. G. C. Greedy randomized adaptive search procedures. Journal of Global Optimization, 1995."
  ]
},
{
  "id": "guided-local-search",
  "name": "引导局部搜索",
  "nameEn": "Guided Local Search",
  "summary": "局部搜索一旦停住，就给当前解里最疼的那些特征加罚，逼后续搜索离开它们。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "引导局部搜索",
    "GLS",
    "guided local search"
  ],
  "principle": [
    {
      "title": "罚的是特征，不是解",
      "paragraphs": [
        "旅行商的特征可以是边。局部搜索在真实距离上爬到局部最优后，看这条回路用了哪些边，给「又长、又还没被罚过」的边增加惩罚。下一次局部搜索优化的是增广目标：真实长度加上 λ 乘以边的惩罚。",
        "效用定义为特征代价除以（1 + 已有惩罚）。长边优先被罚；已经被罚过很多次的边效用下降，惩罚会转移到别的边。这样不会永远盯着同一条边。"
      ],
      "formula": {
        "tex": "f'(x)=f(x)+\\lambda \\sum_{i \\in F(x)} p_i",
        "caption": "F(x) 是解 x 用到的特征，p_i 是该特征累计被罚的次数。"
      }
    },
    {
      "title": "λ 把惩罚翻译成目标的单位",
      "paragraphs": [
        "λ 太小，惩罚改不动局部搜索，算法等于多跑几次同一个爬山。λ 太大，搜索只顾着躲开被罚的边，真实长度反而变差。一个常见的起点是让 λ 与当前目标同量级再乘一个小系数，例如平均边长的一个比例。",
        "真正要报告的始终是真实长度，不是增广长度。惩罚只用来赶路。全局最好按真实目标更新。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "内层是增广距离上的 2-opt。每次停住，就把当前回路上效用最高的那条边惩罚加一，无向边的两个方向一起加。λ 取 0.12。三十轮后输出见过的真实最短长度，不要输出带惩罚的增广值。"
      ]
    }
  ],
  "pros": [
    "能把现成的局部搜索留着，只在外面加惩罚。",
    "惩罚有效用公式，不是随机涂黑一些边。",
    "在二次分配、旅行商和约束满足上都有成功应用。"
  ],
  "cons": [
    "特征要选得对。特征太粗，惩罚会误伤好边。",
    "λ 仍然是一个尺度参数。"
  ],
  "pitfalls": [
    {
      "title": "用增广目标更新全局最好",
      "detail": "一条惩罚很低但绕很远的回路会看起来很好。档案里必须存真实目标。"
    },
    {
      "title": "只罚一次就停",
      "detail": "引导来自反复「爬完 → 加罚 → 再爬」。只罚一次等于把距离矩阵改坏一次。"
    }
  ],
  "knobs": [
    {
      "name": "λ",
      "hint": "与边长同单位。先用平均边长的 0.1 到 0.3。"
    },
    {
      "name": "特征",
      "hint": "旅行商用边。调度可以用「工件 a 紧挨着工件 b」。"
    }
  ],
  "python": [
    {
      "filename": "guided_local_search.py",
      "caption": "2-opt 优化真实距离加惩罚。每轮给当前回路上最刺眼的边加罚，档案记录真实长度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\npenalty = np.zeros((n, n))\nlam = 0.12\n\ndef aug(tour):\n    idx = np.asarray(tour)\n    nxt = np.roll(idx, -1)\n    return float(np.sum(D[idx, nxt] + lam * penalty[idx, nxt]))\n\ndef two_opt_aug(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        base = aug(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                if aug(cand) + 1e-12 < base:\n                    tour, improved = cand, True\n                    break\n            if improved:\n                break\n    return tour\n\ntour = two_opt(nearest_neighbor(0))\nbest = tour_len(tour)\nfor _ in range(30):\n    tour = two_opt_aug(tour)\n    best = min(best, tour_len(tour))\n    utilities = []\n    for i in range(n):\n        a, b = tour[i], tour[(i + 1) % n]\n        utilities.append((D[a, b] / (1 + penalty[a, b]), a, b))\n    _, a, b = max(utilities)\n    penalty[a, b] += 1\n    penalty[b, a] += 1\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "tabu-search",
    "hill-climbing",
    "iterated-local-search"
  ],
  "sources": [
    "Voudouris, C., Tsang, E. Guided local search and its application to the traveling salesman problem. European Journal of Operational Research, 1999."
  ]
},
{
  "id": "scatter-search",
  "name": "分散搜索",
  "nameEn": "Scatter Search",
  "summary": "维持一个小而多样的参考集，用系统性的组合产生新解，改进之后再决定谁回到参考集。",
  "family": "局部搜索",
  "tasks": [
    "continuous",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "分散搜索",
    "scatter search",
    "参考集"
  ],
  "principle": [
    {
      "title": "参考集不是普通种群",
      "paragraphs": [
        "参考集通常只有一二十个解，分成两部分：质量好的，以及离现有成员远的。它故意不大。遗传算法靠概率选择和随机交叉繁殖一大群；分散搜索靠预先写好的组合方法，把参考集里的子集系统地配在一起。",
        "组合在连续问题上可以是连线：$x = x_a + r (x_b - x_a)$，r 不限于 $[0,1]$，以便延伸到两点之外。在排列问题上，组合常常是投票保留两边都有的边，再用贪心补全。"
      ],
      "formula": {
        "tex": "x = x^{(a)} + r\\,(x^{(b)}-x^{(a)})",
        "caption": "r 取在 0 和 1 之间是内插，取在外面是外推。参考集方法会把几种 r 都试一遍，而不是只随机一次。"
      }
    },
    {
      "title": "改进是算法的一部分",
      "paragraphs": [
        "新组合出来的点先经过局部改进，再和参考集比。改进可以是坐标搜索、单纯形，或组合问题上的 2-opt。没有改进阶段的「分散搜索」只是小种群的线性重组。",
        "更新参考集时不能只留最好的几个，否则多样性那一半会消失，后续组合都挤在同一个盆地。示例在球函数上保留 5 个最好的点，并用高斯爬山做改进。"
      ]
    },
    {
      "title": "和遗传算法的分工",
      "paragraphs": [
        "解的表示很规整、想要一个小而可控的精英集时，分散搜索的参考集更好解释。表示是复杂排列、已经有好用的交叉算子时，遗传算法或模因算法更常见。两者都不是对方的特例，尽管都能看成种群方法。"
      ]
    }
  ],
  "pros": [
    "参考集小，每一轮的组合次数可控。",
    "质量和多样性分开维护，不容易早熟成清一色。",
    "组合方式是确定的公式，便于复现。"
  ],
  "cons": [
    "多样性用什么距离衡量，换问题就要重写。",
    "参考集太小且改进很强时，几轮以后仍可能挤成一团。"
  ],
  "pitfalls": [
    {
      "title": "参考集只按目标排序截断",
      "detail": "多样性成员被挤掉后，线性组合不再探索。至少留一两个离群点。"
    },
    {
      "title": "r 永远取 0.5",
      "detail": "所有新点都是中点，外推带来的探索没有了。"
    }
  ],
  "knobs": [
    {
      "name": "参考集大小",
      "hint": "质量成员和多样成员各几个，要分开设。"
    },
    {
      "name": "改进步数",
      "hint": "改进太弱，差的组合直接进参考集；太强，则每轮都很贵。"
    }
  ],
  "python": [
    {
      "filename": "scatter_search.py",
      "caption": "二维球函数。参考集取当前最好的若干点，沿连线取三个系数生成新点，再做小步爬山。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(0)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npoints = rng.uniform(lo, hi, size=(16, dim))\nvalues = np.array([f(x) for x in points])\n\ndef improve(x):\n    x = x.copy()\n    step = 0.4\n    for _ in range(12):\n        trial = np.clip(x + rng.normal(scale=step, size=dim), lo, hi)\n        if f(trial) <= f(x):\n            x = trial\n        step *= 0.85\n    return x\n\nfor _ in range(12):\n    order = np.argsort(values)\n    ref = points[order[:5]]\n    children = []\n    for i in range(5):\n        for j in range(i + 1, 5):\n            direction = ref[j] - ref[i]\n            for scale in (0.3, 0.7, 1.3):\n                children.append(improve(np.clip(ref[i] + scale * direction, lo, hi)))\n    points = np.vstack([ref, children])\n    values = np.array([f(x) for x in points])\nbest = float(values.min())\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "path-relinking",
    "genetic-algorithm",
    "grasp"
  ],
  "sources": [
    "Glover, F. A template for scatter search and path relinking. Artificial Evolution, Lecture Notes in Computer Science, 1998."
  ]
},
{
  "id": "path-relinking",
  "name": "路径重连",
  "nameEn": "Path Relinking",
  "summary": "从起始解一步步改到引导解，使两者的差别逐渐消失。沿途的中间解里常常有比两端都好的点。",
  "family": "局部搜索",
  "tasks": [
    "combinatorial",
    "routing"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "路径重连",
    "path relinking"
  ],
  "principle": [
    {
      "title": "在两个好解之间走一条属性路径",
      "paragraphs": [
        "选一个起始解和一个引导解，它们都应该是已经改进过的好解，而不是随机解。路径上的每一步引入一个引导解才有、起始解还没有的属性。旅行商里，属性可以是「某座城市位于某个位置」，或是「某条边被使用」。",
        "因为两端往往在不同的盆地，连接它们的中间排列会同时带上两边的片段。这些中间点可能比两端都短。路径重连要的就是这些点，而不是一定要走到引导解。"
      ],
      "formula": {
        "tex": "x^{(t+1)} = x^{(t)} \\oplus \\text{一个来自引导解的属性}",
        "caption": "⊕ 表示引入该属性并保持解合法。走到引导解或属性用尽时停止。"
      }
    },
    {
      "title": "回路要先对齐",
      "paragraphs": [
        "同一条回路旋转、反向之后，城市的下标位置全变了。直接按下标去靠拢，会把同一条回路当成很远。示例先把引导回路旋转到和起始回路同一座城市开头，再选正向或反向里位置更一致的那一个。",
        "然后从左到右，把起始回路每个位置上的城市换成引导回路在该位置的城市，做法是交换。每交换一次就计算真实长度，留下沿途最短的排列。"
      ]
    },
    {
      "title": "它常接在分散搜索后面",
      "paragraphs": [
        "分散搜索负责产生新解，路径重连负责在参考集里一对精英之间再挖一层。也可以直接对两个 2-opt 局部最优做重连。若两端只是随机排列，中间解的质量通常不会好，因为没有精英结构可借。"
      ]
    }
  ],
  "pros": [
    "利用两个已知好解的结构，而不是从零扰动。",
    "沿途就能收集候选，不一定要走完全程。",
    "和分散搜索、禁忌搜索都有现成的接法。"
  ],
  "cons": [
    "属性定义不当会走出大量非法解或等价解。",
    "两端太像时，路径很短，挖不到新东西。"
  ],
  "pitfalls": [
    {
      "title": "不对齐回路就按位置交换",
      "detail": "旋转后的同一条回路会被重连弄乱，长度反而变差。"
    },
    {
      "title": "只返回引导解",
      "detail": "引导解本来就有。应返回路径上真实目标最好的中间解。"
    }
  ],
  "knobs": [
    {
      "name": "属性",
      "hint": "位置、边、还是相邻关系。边属性通常更适合旅行商。"
    },
    {
      "name": "两端怎么选",
      "hint": "用质量最好的和与它差别大的精英配对，不要总是配两个几乎一样的解。"
    }
  ],
  "python": [
    {
      "filename": "path_relinking.py",
      "caption": "两条 2-opt 局部最优先按起点和方向对齐，再逐步换成引导排列。输出沿途最短的回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ndef align(source, guide):\n    k = guide.index(source[0])\n    forward = guide[k:] + guide[:k]\n    backward = [source[0]] + list(reversed(forward[1:]))\n    match_f = sum(a == b for a, b in zip(source, forward))\n    match_b = sum(a == b for a, b in zip(source, backward))\n    return forward if match_f >= match_b else backward\n\nstarts = [two_opt(list(rng.permutation(n))) for _ in range(4)]\nbest = min(tour_len(t) for t in starts)\nfor a in range(4):\n    for b in range(4):\n        if a == b:\n            continue\n        cur = starts[a][:]\n        guide = align(cur, starts[b])\n        for pos in range(n):\n            if cur[pos] == guide[pos]:\n                continue\n            swap = cur.index(guide[pos])\n            cur[pos], cur[swap] = cur[swap], cur[pos]\n            best = min(best, tour_len(cur))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "scatter-search",
    "tabu-search",
    "two-opt"
  ],
  "sources": [
    "Glover, F., Laguna, M., Martí, R. Fundamentals of scatter search and path relinking. Control and Cybernetics, 2000."
  ]
}
];
