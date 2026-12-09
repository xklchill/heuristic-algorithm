import type { Algorithm } from "../types";

export const supplementAlgorithms: Algorithm[] = [
{
  "id": "cultural",
  "name": "文化算法",
  "nameEn": "Cultural Algorithm",
  "summary": "种群之外再维护一个信念空间：记下目前最好的解，以及优秀个体所在的区间，新个体从这套信念里采样。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "文化算法",
    "cultural algorithm",
    "信念空间"
  ],
  "principle": [
    {
      "title": "两层记忆",
      "paragraphs": [
        "Reynolds 把进化分成种群层和信念层。种群里每个个体仍是一个候选解。信念空间至少记两件事：情境知识是到目前为止最好的解；规范知识是每一维上「好个体落在哪一段」的上下界。",
        "新个体不是只从父代交叉出来的。它在规范区间里抽样，并被情境知识拉向当前最好解。被接受的个体再回去修改信念：更好的解替换情境知识，落在好区域里的坐标会把规范区间收紧或平移。"
      ],
      "formula": {
        "tex": "x_j \\sim U(l_j, u_j),\\quad x \\leftarrow x + r(x^{\\star}-x)",
        "caption": "l、u 是规范知识的上下界，x* 是情境知识。示例先在区间里抽样，再向最好解走一步。"
      }
    },
    {
      "title": "和遗传算法的差别",
      "paragraphs": [
        "遗传算法的信息只活在个体里，一个好基因要靠被选中才传下去。文化算法把「这一带值得搜」写成显式的区间，整个种群下一轮都看得到。区间收得太快，信念就变成一个点，探索停止。",
        "示例在二维球函数上维护上下界。每代取最好的四分之一来更新区间：边界向这些好个体的最小、最大坐标移动一截，而不是一下子缩成它们的范围。"
      ]
    },
    {
      "title": "什么时候有用",
      "paragraphs": [
        "问题有明确的「好区域会移动」时，规范知识比一条固定的搜索盒有用。约束优化里也可以把信念写成可行域的近似。示例只演示无约束的球函数，用来看两层更新，不处理约束。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ],
      "steps": [
        "初始化种群，信念的区间等于搜索盒，情境知识取当前最好。",
        "在规范区间内抽样，并向情境知识移动。",
        "更好的个体替换情境知识。",
        "用本代较好的个体平移并略微收紧每一维的上下界。"
      ]
    }
  ],
  "pros": [
    "好区域被写成显式区间，不依赖某一次交叉碰巧留下。",
    "种群层和信念层可以换成别的进化算子，框架还在。",
    "区间更新的方向看得懂，便于调试。"
  ],
  "cons": [
    "区间收太快会早熟，收太慢就和均匀随机差不多。",
    "高维时每一维单独的区间忽略了变量之间的相关。"
  ],
  "pitfalls": [
    {
      "title": "规范区间不设最小宽度",
      "detail": "上下界重叠以后，新个体不再有随机性，种群钉死在一个点上。"
    },
    {
      "title": "用全部个体更新区间",
      "detail": "差解会把区间重新撑满，信念等于没有筛选。"
    }
  ],
  "knobs": [
    {
      "name": "接受比例",
      "hint": "只用最好的一部分更新区间。示例取前 25%。"
    },
    {
      "name": "收紧步长",
      "hint": "每代把边界向好个体移动的比例。太大则几代就塌缩。"
    }
  ],
  "python": [
    {
      "filename": "cultural.py",
      "caption": "二维球函数。信念空间保存最好解和每一维的上下界，新个体在区间内抽样后再向最好解移动。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(21)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 16\nX = rng.uniform(lo, hi, size=(pop, dim))\nlow = np.full(dim, lo)\nhigh = np.full(dim, hi)\nbest_x = X[0].copy()\nbest = f(best_x)\nfor _ in range(30):\n    kids = []\n    for _i in range(pop):\n        base = rng.uniform(low, high)\n        trial = np.clip(base + rng.random(dim) * (best_x - base), lo, hi)\n        kids.append(trial)\n    X = np.array(kids)\n    values = np.array([f(x) for x in X])\n    order = np.argsort(values)\n    if values[order[0]] < best:\n        best = float(values[order[0]])\n        best_x = X[order[0]].copy()\n    accepted = X[order[: max(2, pop // 4)]]\n    low = np.clip(0.7 * low + 0.3 * accepted.min(axis=0), lo, hi)\n    high = np.clip(0.7 * high + 0.3 * accepted.max(axis=0), lo, hi)\n    span = np.maximum(high - low, 0.05)\n    mid = 0.5 * (high + low)\n    low = np.clip(mid - 0.5 * span, lo, hi)\n    high = np.clip(mid + 0.5 * span, lo, hi)\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "differential-evolution",
    "scatter-search"
  ],
  "sources": [
    "Reynolds, R. G. An introduction to cultural algorithms. Proceedings of the Third Annual Conference on Evolutionary Programming, 1994."
  ]
},
{
  "id": "umda",
  "name": "分布估计算法",
  "nameEn": "Estimation of Distribution Algorithm",
  "summary": "不交叉个体。选出较好的一批后，估计它们的分布，下一轮直接从新分布里抽样。一元正态的版本叫 UMDA。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "combinatorial",
    "large"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "EDA",
    "UMDA",
    "分布估计",
    "PBIL"
  ],
  "principle": [
    {
      "title": "用分布代替重组",
      "paragraphs": [
        "遗传算法用交叉把两个父代拼起来，相关的坐标容易被拆开。分布估计算法改成：选出最好的一部分个体，用它们估计一个概率模型，再从模型抽样得到下一代。模型里如果写了变量之间的依赖，好的组合可以整块留下。",
        "最简单的连续模型是一元高斯，各维独立，这就是 UMDA。均值和标准差只从被选中的个体计算。离散的 0/1 版本则是每一维一个频率。Baluja 的 PBIL 不整代替换分布，而是用选中个体把一条概率向量慢慢推过去，示例做的是整代替换的 UMDA。"
      ],
      "formula": {
        "tex": "x_j \\sim \\mathcal{N}(\\hat\\mu_j, \\hat\\sigma_j^2)",
        "caption": "均值和方差只在被选中的个体上估计。各维独立，所以抓不住协方差。"
      }
    },
    {
      "title": "和交叉熵、CMA-ES",
      "paragraphs": [
        "交叉熵也是精英上更新高斯，通常还做平滑。UMDA 每代用选中集完全替换参数，可以再加一个很小的标准差下界，避免分布塌成一个点。CMA-ES 估计的是完整协方差，UMDA 故意不做这件事，所以便宜，也解决不了旋转后的椭圆谷。",
        "示例在 6 维球函数上每轮抽 30 个点，留下最好的 10 个估计一元高斯。球函数各维独立，这个模型是匹配的。"
      ]
    },
    {
      "title": "模型选错会怎样",
      "paragraphs": [
        "变量强相关时，一元模型会在每一维上单独收缩，路径变成锯齿。这时候要么换成能表示依赖的贝叶斯网络，要么直接用 CMA-ES。不要靠把种群加大来弥补一个独立假设。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "没有交叉算子，实现就是估计加抽样。",
    "各维独立时，和问题结构一致，收敛直接。",
    "概率模型可以换成更复杂的，框架不变。"
  ],
  "cons": [
    "一元版本看不见变量相关。",
    "选得太狠时标准差一代变零，搜索停止。"
  ],
  "pitfalls": [
    {
      "title": "标准差不加下限",
      "detail": "10 个几乎相同的精英会给出数值上的零方差，下一轮全部抽在同一个点。"
    },
    {
      "title": "用整个种群估计",
      "detail": "差解会把分布重新撑开。UMDA 的分布只在被选中的子集上估计。"
    }
  ],
  "knobs": [
    {
      "name": "选择比例",
      "hint": "一半或三分之一常见。越小，分布收得越快。"
    },
    {
      "name": "是否平滑",
      "hint": "可以把新的均值和上一代做平均，避免一轮噪声把分布拉飞。"
    }
  ],
  "python": [
    {
      "filename": "umda.py",
      "caption": "6 维球函数上的 UMDA。每轮 30 个样本，最好的 10 个估计一元高斯，再抽样替换整个种群。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(22)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 6\n\nmean = np.zeros(dim)\nstd = np.full(dim, 2.5)\nbest = f(mean)\nfor _ in range(25):\n    samples = np.clip(rng.normal(mean, std, size=(30, dim)), lo, hi)\n    values = np.array([f(x) for x in samples])\n    elite = samples[np.argsort(values)[:10]]\n    mean = elite.mean(axis=0)\n    std = np.maximum(elite.std(axis=0), 1e-3)\n    best = min(best, float(values.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cross-entropy",
    "cma-es",
    "differential-evolution"
  ],
  "sources": [
    "Mühlenbein, H., Paaß, G. From recombination of genes to the estimation of distributions I. Binary parameters. PPSN 1996."
  ]
},
{
  "id": "gene-expression",
  "name": "基因表达式编程",
  "nameEn": "Gene Expression Programming",
  "summary": "基因是一条定长符号串，前半段可以是运算符，后半段只能是变量或常数。按宽度优先译成表达式树。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "GEP",
    "基因表达式",
    "K表达式"
  ],
  "principle": [
    {
      "title": "头和尾",
      "paragraphs": [
        "Ferreira 把个体写成定长基因，避免遗传规划那种忽长忽短的树。头的长度 h 自定，里面可以是运算符或终结符。尾只能是终结符，长度是 h(n-1)+1，n 是运算符最多的参数个数。这样无论头里有多少运算符，都译得出一棵完整的树。",
        "译码按宽度优先，也就是 K 表达式：根是第一个符号，遇到运算符就按顺序取后面的符号当子节点。没被这棵树用到的尾部符号仍然留在基因里，交叉时可以变成下一代表达式的一部分。"
      ],
      "formula": {
        "tex": "t=h(n-1)+1",
        "caption": "二元运算符时 n=2。示例头长 4，尾长 5，基因总长 9。"
      }
    },
    {
      "title": "遗传算子改的是串",
      "paragraphs": [
        "交叉、变异作用在定长串上，译码之后才是树。所以总能得到合法表达式，不必像遗传规划那样丢掉超深的子树。变异可以把头里的加法改成乘法，也可以把一个终结符换成另一个。",
        "示例用加法和乘法拟合 y = x^2 + x。适应度是采样点上的均方误差。锦标赛选出父代，单点交叉再以小概率改一个符号。"
      ]
    },
    {
      "title": "和遗传规划",
      "paragraphs": [
        "遗传规划的个体就是树，子树交换会改变大小。基因表达式编程的个体永远是那一条定长串，表现型的树可大可小，但基因型的长度不变。读结果时要译码，不能把基因本身当成公式从左读到右。"
      ]
    }
  ],
  "pros": [
    "基因长度固定，交叉不会产生非法树。",
    "没用到的尾部符号给以后的表达式留了材料。",
    "符号回归的结果可以译成可读的式子。"
  ],
  "cons": [
    "头长限制了表达式的最大深度，复杂公式需要更长的头。",
    "常数若只有少数几个，系数拟合能力弱。"
  ],
  "pitfalls": [
    {
      "title": "按前序而不是宽度优先译码",
      "detail": "那不是 K 表达式，头尾长度的保证也不再对应同一棵树。"
    },
    {
      "title": "尾里放进运算符",
      "detail": "译码可能缺子节点。尾只能是变量和常数。"
    }
  ],
  "knobs": [
    {
      "name": "头长",
      "hint": "决定最深的表达式。拟合低阶多项式用 3 到 5 就够。"
    },
    {
      "name": "函数集",
      "hint": "只有加和乘时不会出现除零。加上除法必须定义除零的返回值。"
    }
  ],
  "python": [
    {
      "filename": "gep.py",
      "caption": "头长 4 的基因表达式编程，加法和乘法，拟合 y = x^2 + x。打印最好的均方误差。",
      "requires": "Python 标准库",
      "code": "import random\nrandom.seed(1)\nxs = [i / 2 for i in range(-3, 4)]\nys = [x * x + x for x in xs]\nhead, tail = 4, 5\nfuncs = [\"+\", \"*\"]\nterms = [\"x\", \"1\", \"0\"]\n\ndef rand_gene():\n    return [random.choice(funcs + terms) for _ in range(head)] + [random.choice(terms) for _ in range(tail)]\n\ndef decode(gene):\n    root = [gene[0], None, None] if gene[0] in funcs else [gene[0]]\n    queue = [root] if gene[0] in funcs else []\n    i = 1\n    while queue:\n        node = queue.pop(0)\n        for slot in (1, 2):\n            tok = gene[i]\n            i += 1\n            child = [tok, None, None] if tok in funcs else [tok]\n            node[slot] = child\n            if tok in funcs:\n                queue.append(child)\n    return root\n\ndef ev(node, x):\n    if node[0] == \"x\":\n        return x\n    if node[0] in (\"0\", \"1\"):\n        return float(node[0])\n    a, b = ev(node[1], x), ev(node[2], x)\n    return a + b if node[0] == \"+\" else a * b\n\ndef mse(gene):\n    tree = decode(gene)\n    err = 0.0\n    for x, y in zip(xs, ys):\n        value = ev(tree, x)\n        err += (value - y) ** 2\n    return err / len(xs)\n\npop = [rand_gene() for _ in range(40)]\nbest = min(mse(g) for g in pop)\nfor _ in range(40):\n    nxt = []\n    while len(nxt) < 40:\n        group = random.sample(pop, 3)\n        parent = min(group, key=mse)[:]\n        other = min(random.sample(pop, 3), key=mse)\n        cut = random.randrange(1, head + tail)\n        child = parent[:cut] + other[cut:]\n        if random.random() < 0.3:\n            j = random.randrange(head + tail)\n            child[j] = random.choice(funcs + terms) if j < head else random.choice(terms)\n        nxt.append(child)\n    pop = nxt\n    best = min(best, min(mse(g) for g in pop))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "genetic-programming",
    "grammatical-evolution",
    "genetic-algorithm"
  ],
  "sources": [
    "Ferreira, C. Gene expression programming: a new adaptive algorithm for solving problems. Complex Systems, 2001."
  ]
},
{
  "id": "grammatical-evolution",
  "name": "文法进化",
  "nameEn": "Grammatical Evolution",
  "summary": "个体是一串整数密码子。从起始符号开始，用密码子对产生式个数取余，决定下一步把哪个非终结符展开。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "feature"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "GE",
    "文法进化",
    "grammatical evolution"
  ],
  "principle": [
    {
      "title": "密码子映射到产生式",
      "paragraphs": [
        "O'Neill 和 Ryan 不直接进化树，也不进化带运算符的基因。个体是一串整数。文法用巴科斯范式写好，例如表达式可以展开成加法、乘法、变量或常数。每遇到一个非终结符，就用下一个密码子除以该符号的产生式个数，余数决定用哪一条。",
        "密码子用完了还可以从头再包一层，叫做 wrapping，但要限制次数，否则有的串会无限展开。展开结束后得到一个具体表达式，再用数据算误差。"
      ],
      "formula": {
        "tex": "\\text{规则} = \\mathrm{codon} \\bmod |\\text{产生式}|",
        "caption": "每个非终结符自己的产生式列表长度不同，所以同一个密码子在不同符号上含义不同。"
      }
    },
    {
      "title": "改文法就是改搜索空间",
      "paragraphs": [
        "想禁止除法，就从文法里删掉那条产生式，个体的整数串不用改格式。这是文法进化和基因表达式编程的差别：合法的结构由文法保证，不由头尾长度保证。",
        "示例的文法只有加法、乘法、变量 x 和常数 0、1、2，用来拟合 y = x^2 + x。密码子长度 16，最多包两层。"
      ]
    },
    {
      "title": "映射会有冗余",
      "paragraphs": [
        "很多不同的整数串译成同一棵表达式，因为取余把一大段整数捏成同一条规则。变异一个密码子不一定改变表达式。选择看的是译出来的误差，不是密码子本身像不像。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "换一套文法就能换一类程序，个体表示不用重写。",
    "整数交叉和变异都很简单。",
    "非法结构在文法里就排除了。"
  ],
  "cons": [
    "wrapping 和深度限制要另外写，否则部分个体译不出来。",
    "冗余使得一部分变异是空操作，有效步数比看起来少。"
  ],
  "pitfalls": [
    {
      "title": "产生式个数会变还用固定除数",
      "detail": "必须对当前这个非终结符的产生式个数取余，不能对基因长度取余。"
    },
    {
      "title": "不限制 wrapping",
      "detail": "左递归文法会把密码子用完还在展开。要规定最多包几层，失败就给一个很差的适应度。"
    }
  ],
  "knobs": [
    {
      "name": "密码子长度",
      "hint": "太短则大表达式译不出来。示例用 16。"
    },
    {
      "name": "wrapping 次数",
      "hint": "1 到 3 常见。设为 0 则密码子不够就判失败。"
    }
  ],
  "python": [
    {
      "filename": "grammatical_evolution.py",
      "caption": "整数密码子按文法展开成只含加法和乘法的表达式，拟合 y = x^2 + x。",
      "requires": "Python 标准库",
      "code": "import random\nrandom.seed(2)\nxs = [i / 2 for i in range(-3, 4)]\nys = [x * x + x for x in xs]\ngrammar = {\n    \"E\": [[\"E\", \"+\", \"E\"], [\"E\", \"*\", \"E\"], [\"x\"], [\"N\"]],\n    \"N\": [[\"0\"], [\"1\"], [\"2\"]],\n}\n\ndef translate(codons):\n    i = [0]\n    wraps = [0]\n\n    def expand(symbol, depth):\n        if depth > 12:\n            return None\n        if symbol not in grammar:\n            return symbol\n        if i[0] >= len(codons):\n            wraps[0] += 1\n            if wraps[0] > 2:\n                return None\n            i[0] = 0\n        choice = grammar[symbol][codons[i[0]] % len(grammar[symbol])]\n        i[0] += 1\n        parts = []\n        for tok in choice:\n            child = expand(tok, depth + 1)\n            if child is None:\n                return None\n            parts.append(child)\n        return parts[0] if len(parts) == 1 else parts\n\n    return expand(\"E\", 0)\n\ndef ev(node, x):\n    if node == \"x\":\n        return x\n    if node in (\"0\", \"1\", \"2\"):\n        return float(node)\n    left, op, right = node\n    a, b = ev(left, x), ev(right, x)\n    return a + b if op == \"+\" else a * b\n\ndef mse(codons):\n    tree = translate(codons)\n    if tree is None:\n        return 1e3\n    err = 0.0\n    for x, y in zip(xs, ys):\n        value = ev(tree, x)\n        if abs(value) > 1e6:\n            return 1e3\n        err += (value - y) ** 2\n    return err / len(xs)\n\npop = [[random.randrange(8) for _ in range(16)] for _ in range(40)]\nbest = min(mse(g) for g in pop)\nfor _ in range(30):\n    nxt = []\n    while len(nxt) < 40:\n        parent = min(random.sample(pop, 3), key=mse)[:]\n        other = min(random.sample(pop, 3), key=mse)\n        cut = random.randrange(1, 16)\n        child = parent[:cut] + other[cut:]\n        if random.random() < 0.3:\n            child[random.randrange(16)] = random.randrange(8)\n        nxt.append(child)\n    pop = nxt\n    best = min(best, min(mse(g) for g in pop))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "gene-expression",
    "genetic-programming",
    "genetic-algorithm"
  ],
  "sources": [
    "O'Neill, M., Ryan, C. Grammatical evolution. IEEE Transactions on Evolutionary Computation, 2001."
  ]
},
{
  "id": "chc",
  "name": "CHC",
  "nameEn": "CHC Adaptive Search",
  "summary": "没有每代都做的变异。只有汉明距离够大的父代才交叉，子代和父代放在一起挑最好的；种群停滞时再做一次剧烈的灾变。",
  "family": "进化计算",
  "tasks": [
    "combinatorial",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "CHC",
    "跨世代精英选择",
    "HUX"
  ],
  "principle": [
    {
      "title": "近亲不交配",
      "paragraphs": [
        "Eshelman 的 CHC 用在二进制串上。两个父代先算汉明距离，只有距离大于阈值的才允许交叉。交叉用 HUX：不同的那些位上随机交换一半，相同的位保持不动。这样子代一定落在父母的中间，不会靠变异凭空造出新的 1。",
        "平时没有突变。选择是跨世代的：父代和子代合成一池，留下最好的 N 个。最好的父代只要还在池子里就不会被差的子代替换掉。"
      ],
      "formula": {
        "tex": "\\text{交叉当且仅当 } H(p_1,p_2) > d",
        "caption": "H 是汉明距离。d 每代若没有新个体进入种群，就减 1。"
      }
    },
    {
      "title": "灾变",
      "paragraphs": [
        "阈值降到 0 还是没有新个体，说明种群挤在一起。这时保留最好的一个串，其余个体相对这个最好串翻转大约 35% 的位，阈值恢复到染色体长度的四分之一。这叫灾变，是 CHC 重新获得多样性的唯一来源。",
        "示例在 24 位 One-Max 上运行。打印还缺多少个 1。0 表示已经找到全 1 串。"
      ]
    },
    {
      "title": "和标准遗传算法",
      "paragraphs": [
        "标准遗传算法每代都有小概率翻位，多样性靠这个小概率维持。CHC 把小突变拿掉，改成「距离门槛加一次性的大突变」。门槛太高，几乎不产生子代；灾变比例太小，重启以后还是同一簇。"
      ]
    }
  ],
  "pros": [
    "精英不会被差的子代挤掉。",
    "距离门槛阻止近亲繁殖，种群不会只靠翻一个位抖动。",
    "只有灾变比例和初始门槛，参数少。"
  ],
  "cons": [
    "平时完全没有突变，门槛若降得太慢，会空转很多代。",
    "HUX 只能用在二进制或可以定义汉明距离的编码上。"
  ],
  "pitfalls": [
    {
      "title": "每代都加一点翻位",
      "detail": "那就不是 CHC。小突变会绕过「只有灾变才能引入新位」这条设计。"
    },
    {
      "title": "灾变时把最好的个体也翻乱",
      "detail": "精英必须原样留下，否则已经找到的全 1 会被毁掉。"
    }
  ],
  "knobs": [
    {
      "name": "初始距离门槛",
      "hint": "常取位长的四分之一。"
    },
    {
      "name": "灾变翻转比例",
      "hint": "0.35 是原文常用值。太大等于完全随机重启。"
    }
  ],
  "python": [
    {
      "filename": "chc.py",
      "caption": "24 位 One-Max。只有汉明距离够大才做 HUX，种群停滞后退回门槛并做一次灾变。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(3)\nbits, pop = 24, 12\nX = rng.integers(0, 2, size=(pop, bits))\nthreshold = bits // 4\nbest = int(X.sum(axis=1).max())\n\ndef hamming(a, b):\n    return int(np.sum(a != b))\n\nfor _ in range(80):\n    kids = []\n    order = rng.permutation(pop)\n    for i in range(0, pop - 1, 2):\n        a, b = X[order[i]], X[order[i + 1]]\n        dist = hamming(a, b)\n        if dist <= threshold:\n            continue\n        differ = np.flatnonzero(a != b)\n        rng.shuffle(differ)\n        child_a, child_b = a.copy(), b.copy()\n        for idx in differ[: len(differ) // 2]:\n            child_a[idx], child_b[idx] = child_b[idx], child_a[idx]\n        kids.extend([child_a, child_b])\n    if kids:\n        pool = np.vstack([X, kids])\n        X = pool[np.argsort(-pool.sum(axis=1))[:pop]]\n    else:\n        threshold -= 1\n    if threshold < 0:\n        elite = X[int(np.argmax(X.sum(axis=1)))].copy()\n        X = np.vstack([elite, np.tile(elite, (pop - 1, 1))])\n        flips = rng.random((pop - 1, bits)) < 0.35\n        X[1:] = np.where(flips, 1 - X[1:], X[1:])\n        threshold = bits // 4\n    best = max(best, int(X.sum(axis=1).max()))\nprint(\"best\", bits - best)\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "quantum-ga",
    "memetic"
  ],
  "sources": [
    "Eshelman, L. J. The CHC adaptive search algorithm. Foundations of Genetic Algorithms, 1991."
  ]
},
{
  "id": "cooperative-coevolution",
  "name": "协同进化",
  "nameEn": "Cooperative Coevolution",
  "summary": "把高维向量拆成几组，每组一个子种群。优化某一组时，其余坐标钉在目前各组的最好值上。",
  "family": "进化计算",
  "tasks": [
    "large",
    "continuous",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "CC",
    "CCGA",
    "协同进化",
    "合作协同"
  ],
  "principle": [
    {
      "title": "分组而不是一条长染色体",
      "paragraphs": [
        "Potter 和 De Jong 针对变量很多、而且可以分成几乎独立的几块。每一块有自己的子种群，个体只包含这一块的坐标。评价一个子个体时，把它嵌进一条完整向量：其他块用该块当前最好的代表。",
        "一轮里依次优化每一块。块与块之间的耦合只通过这个「其他块取最好代表」传递。完全可分的函数上，各块可以独立收到自己的最优；强耦合时，这个代表会把别的块的误差锁进来。"
      ],
      "formula": {
        "tex": "f_k(y)=f(x_1^{\\star},\\ldots,y,\\ldots,x_m^{\\star})",
        "caption": "优化第 k 组时，y 是这一组的候选，其余组用该组当前最好的 x*。"
      }
    },
    {
      "title": "和一次性高维差分进化",
      "paragraphs": [
        "一条 20 维的差分进化要在全部坐标上同时维持差向量。协同进化把 20 维拆成 4 组、每组 5 维，每组的种群可以很小。总评价次数是各组评价次数之和，不是各组种群的乘积。",
        "示例的目标是 20 维球函数，按坐标均分成 4 组。每组用一个小的随机爬山更新代表。因为球函数可分，各组收到 0 附近即可。"
      ]
    },
    {
      "title": "分组本身是算法的一部分",
      "paragraphs": [
        "组若把两个强耦合的变量拆开，代表向量会来回改口。随机分组、每若干代重分一次，是后来的补救。示例用固定分组，只说明协同的评价方式，不处理自动分组。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "维度上去之后，不必维持一个覆盖全部坐标的大种群。",
    "可分或弱耦合的问题，各组可以并行。",
    "评价方式明确：缺的坐标用最好代表填上。"
  ],
  "cons": [
    "强耦合变量被拆开时，代表会互相打架。",
    "固定分组不会自己发现该把谁放在一组。"
  ],
  "pitfalls": [
    {
      "title": "评价子个体时其他坐标用随机值",
      "detail": "那是噪声评价，不是协同进化。其他坐标应是各组当前的代表。"
    },
    {
      "title": "把各组最好值相加当成总目标",
      "detail": "必须把它们嵌回同一条完整向量再算 f，各组的局部 f 不能代替。"
    }
  ],
  "knobs": [
    {
      "name": "组的大小",
      "hint": "完全可分时可以一组一个变量。有交互时要大一些。"
    },
    {
      "name": "每组的代数",
      "hint": "一轮里每组更新多少次。太少则代表还很差就被别的组拿去用。"
    }
  ],
  "python": [
    {
      "filename": "cooperative_coevolution.py",
      "caption": "20 维球函数拆成 4 组。优化某一组时，其余坐标用该组当前最好的 5 个数填上。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(4)\n\ndef f(x):\n    return float(np.sum(x * x))\n\ndim, groups, each = 20, 4, 5\nreps = [rng.uniform(-3, 3, size=each) for _ in range(groups)]\nbest = f(np.concatenate(reps))\nfor _ in range(12):\n    for g in range(groups):\n        for _step in range(25):\n            trial = np.clip(reps[g] + rng.normal(scale=0.4, size=each), -5, 5)\n            full = np.concatenate([trial if i == g else reps[i] for i in range(groups)])\n            value = f(full)\n            if value < f(np.concatenate(reps)):\n                reps[g] = trial\n    best = min(best, f(np.concatenate(reps)))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "differential-evolution",
    "cma-es",
    "umda"
  ],
  "sources": [
    "Potter, M. A., De Jong, K. A. A cooperative coevolutionary approach to function optimization. PPSN, 1994."
  ]
},
{
  "id": "rembo",
  "name": "随机嵌入",
  "nameEn": "Random Embedding Bayesian Optimization",
  "summary": "高维函数若只依赖一个低维子空间，就在随机低维截面里搜索，再把低维点用随机矩阵映回原空间。",
  "family": "其他元启发式",
  "tasks": [
    "large",
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "REMBO",
    "随机嵌入",
    "random embedding"
  ],
  "principle": [
    {
      "title": "有效维度",
      "paragraphs": [
        "Wang 等人考虑的是：决策变量有几百上千维，但函数值其实只由其中少数几个线性组合决定。与其在高维盒子里均匀撒点，不如抽一个 D 行 d 列的随机矩阵 A，在 d 维的 y 上搜索，令 x = A y。随机矩阵的列几乎必然与那个未知的有效方向有夹角，所以低维里存在一个 y 能碰到好的 x。",
        "原文的内层是贝叶斯优化，因为每次评价很贵。示例把内层换成小规模差分进化，只演示嵌入本身：20 维向量，函数只依赖它在一个固定方向上的投影，有效维度是 1，嵌入维度取 2。"
      ],
      "formula": {
        "tex": "x = A y,\\quad A \\in \\mathbb{R}^{D \\times d}",
        "caption": "A 的元素独立取自标准正态。y 在一个小盒子里搜索，x 再裁回原问题的边界。"
      }
    },
    {
      "title": "一次嵌入可能偏",
      "paragraphs": [
        "A 的列如果几乎和有效方向垂直，低维截面上的最好值会差一截。论文的做法是换几个独立的 A，每个上各跑一段内层优化，再取最好。示例只用一个嵌入，方向是随机的，但 2 维截面碰到 1 维有效方向的机会已经很大。",
        "不要把 REMBO 理解成「把 CMA-ES 的种群缩小」。它没有在估计协方差，它是在换坐标。有效维度并不低时，嵌入会丢掉真正起作用的方向。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "f(x) = (v·x - 1)^2，v 是一个固定的 20 维单位向量，最优值是 0，任何满足 v·x = 1 的 x 都行。内层在 y 上做差分进化，x = A y。打印最好的函数值。"
      ]
    }
  ],
  "pros": [
    "评价很贵且有效维度低时，搜索维度从 D 降到 d。",
    "嵌入是线性的，实现只有一次矩阵乘法。",
    "内层优化器可以换成任何连续算法。"
  ],
  "cons": [
    "有效维度判断错了，嵌入会系统性漏掉变量。",
    "一次随机 A 的方向不好时，要换嵌入而不是只加代数。"
  ],
  "pitfalls": [
    {
      "title": "在 x 空间里再做一次高维搜索",
      "detail": "那就没有用嵌入。变异和交叉都应该发生在 y 上。"
    },
    {
      "title": "A 的列不正交还以为覆盖了所有方向",
      "detail": "d 小于有效维度时，再正交也覆盖不全。先确认有效维度。"
    }
  ],
  "knobs": [
    {
      "name": "嵌入维度 d",
      "hint": "应不小于有效维度。不确定时略大一点，但远小于 D。"
    },
    {
      "name": "内层预算",
      "hint": "每个嵌入上的评价次数。多个嵌入要分享总预算。"
    }
  ],
  "python": [
    {
      "filename": "rembo.py",
      "caption": "20 维函数只依赖一个隐藏方向。在 2 维 y 上做差分进化，x = A y。原论文内层是贝叶斯优化。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(5)\nhigh, low_dim = 20, 2\ndirection = rng.normal(size=high)\ndirection /= np.linalg.norm(direction)\nembed = rng.normal(size=(high, low_dim))\n\ndef f_y(y):\n    x = embed @ y\n    return float((direction @ x - 1.0) ** 2)\n\nbound = 2.0\npop = 10\nY = rng.uniform(-bound, bound, size=(pop, low_dim))\nfit = np.array([f_y(y) for y in Y])\nfor _ in range(25):\n    for i in range(pop):\n        ids = [k for k in range(pop) if k != i]\n        a, b, c = Y[rng.choice(ids, size=3, replace=False)]\n        mutant = np.clip(a + 0.7 * (b - c), -bound, bound)\n        cross = rng.random(low_dim) < 0.9\n        cross[int(rng.integers(0, low_dim))] = True\n        trial = np.where(cross, mutant, Y[i])\n        value = f_y(trial)\n        if value <= fit[i]:\n            Y[i], fit[i] = trial, value\nprint(\"best\", round(float(fit.min()), 6))\n"
    }
  ],
  "related": [
    "cma-es",
    "differential-evolution",
    "cooperative-coevolution"
  ],
  "sources": [
    "Wang, Z., Hutter, F., Zoghi, M., Matheson, D., de Freitas, N. Bayesian optimization in a billion dimensions via random embeddings. Journal of Artificial Intelligence Research, 2016."
  ]
},
{
  "id": "sms-emoa",
  "name": "SMS-EMOA",
  "nameEn": "S-Metric Selection EMOA",
  "summary": "稳态多目标进化：每次只生一个子代，从最差一层里删掉对超体积贡献最小的那个个体。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "SMS-EMOA",
    "超体积选择",
    "S-metric"
  ],
  "principle": [
    {
      "title": "直接拿超体积当选择",
      "paragraphs": [
        "超体积是前沿相对一个参考点所盖住的体积。SMS-EMOA 不另算拥挤距离，而是问：删掉谁，剩下的集合超体积掉得最少。那个个体对前沿的独占贡献最小，就把它换掉。",
        "算法是稳态的。父代种群有 N 个，只产生 1 个子代，合成 N+1 个，再删 1 个。非支配排序仍用来确定最差的一层，超体积贡献只在那一层里比。前面几层整层保留。"
      ],
      "formula": {
        "tex": "\\Delta(i)=HV(S)-HV(S\\setminus\\{i\\})",
        "caption": "S 是当前最差层。删掉 Δ 最小的个体。二维时可以把点按第一个目标排序后用矩形差计算。"
      }
    },
    {
      "title": "参考点要放在前沿外面",
      "paragraphs": [
        "参考点比所有要保留的目标值都差，超体积才有定义。放得太近，前沿两端的贡献被切掉；放得太远，两端的点会获得不成比例的贡献，中间点被删。示例用 (1.1, 1.1)，因为 ZDT1 的两个目标都落在大约 [0, 1]。",
        "目标一多，精确超体积变贵。SMS-EMOA 的选择压力来自这个指标，所以它在两个目标上很强，三个以上要换成近似超体积或别的指标。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "ZDT1，种群 16，稳态 80 代，每个子代是父代加一个小高斯扰动。打印最终种群的超体积。二维贡献按 f1 排序后的矩形计算。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "选择标准就是想优化的超体积，不另设拥挤距离。",
    "稳态更新，种群大小始终不变。",
    "两个目标上能把前沿两端和中间一起保住。"
  ],
  "cons": [
    "每次选择都要算贡献，目标维数上去以后比 NSGA-II 贵。",
    "参考点是额外参数，设错会偏袒前沿的某一端。"
  ],
  "pitfalls": [
    {
      "title": "在整个种群上而不是最差层上算贡献",
      "detail": "第一层的好点可能因为贡献算法的实现细节被误删。应只在最后一层里淘汰。"
    },
    {
      "title": "参考点被某个解超过",
      "detail": "那个解的贡献变成负数或零，排序失真。参考点要劣于当前所有点。"
    }
  ],
  "knobs": [
    {
      "name": "参考点",
      "hint": "略差于目标的实际上界。ZDT1 用 (1.1, 1.1)。"
    },
    {
      "name": "稳态步数",
      "hint": "每步只生一个子代，步数应明显大于种群大小。"
    }
  ],
  "python": [
    {
      "filename": "sms_emoa.py",
      "caption": "ZDT1 上的 SMS-EMOA。每次加入一个子代，从最差层删掉超体积贡献最小的个体。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(6)\n\ndef objectives(x):\n    f1 = float(np.clip(x[0], 0, 1))\n    rest = np.clip(x[1:], 0, 1)\n    g = 1 + 9 * np.sum(rest) / max(len(rest), 1)\n    f2 = g * (1 - np.sqrt(f1 / g))\n    return np.array([f1, f2])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef hypervolume(fits):\n    front = [p for i, p in enumerate(fits) if not any(dominates(fits[j], p) for j in range(len(fits)) if j != i)]\n    front = sorted(front, key=lambda p: p[0])\n    ref = np.array([1.1, 1.1])\n    hv = 0.0\n    for i, p in enumerate(front):\n        nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n        hv += max(0.0, float(nxt - p[0])) * max(0.0, float(ref[1] - p[1]))\n    return hv\n\ndef hv_of(front):\n    nd = []\n    best_f2 = 1e9\n    for p in sorted(front, key=lambda q: q[0]):\n        if p[1] < best_f2 - 1e-12:\n            nd.append(p)\n            best_f2 = p[1]\n    ref = np.array([1.1, 1.1])\n    total = 0.0\n    for i, p in enumerate(nd):\n        right = nd[i + 1][0] if i + 1 < len(nd) else ref[0]\n        total += max(0.0, right - p[0]) * max(0.0, ref[1] - p[1])\n    return total\n\ndef contribution(front):\n    base = hv_of(front)\n    return [base - hv_of(front[:i] + front[i + 1 :]) for i in range(len(front))]\n\npop = 16\nX = rng.random((pop, 4))\nfor _ in range(80):\n    parent = np.clip(X[int(rng.integers(0, pop))] + rng.normal(scale=0.25, size=4), 0, 1)\n    union = np.vstack([X, parent])\n    fits = [objectives(x) for x in union]\n    remaining = list(range(len(union)))\n    fronts = []\n    pool = remaining[:]\n    while pool:\n        front = [i for i in pool if not any(dominates(fits[j], fits[i]) for j in pool if j != i)]\n        fronts.append(front)\n        pool = [i for i in pool if i not in front]\n    last = fronts[-1]\n    scores = contribution([fits[i] for i in last])\n    drop = last[int(np.argmin(scores))]\n    keep = [i for i in range(len(union)) if i != drop]\n    X = union[keep]\nprint(\"best\", round(hypervolume([objectives(x) for x in X]), 6))\n"
    }
  ],
  "related": [
    "nsga2",
    "ibea",
    "spea2"
  ],
  "sources": [
    "Beume, N., Naujoks, B., Emmerich, M. SMS-EMOA: Multiobjective selection based on dominated hypervolume. European Journal of Operational Research, 2007."
  ]
},
{
  "id": "ibea",
  "name": "IBEA",
  "nameEn": "Indicator-Based Evolutionary Algorithm",
  "summary": "用一个二元质量指标给每个个体打分：它相对于种群里其他人有多好，适应度就是这些指标值的加权和。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "IBEA",
    "指标进化算法",
    "epsilon指标"
  ],
  "principle": [
    {
      "title": "指标代替排序",
      "paragraphs": [
        "Zitzler 和 Künzli 不规定必须用非支配层。给一个二元指标 I(a, b)，表示 a 相对于 b 有多好。加性 ε 指标是把 a 的每个目标减去同一个数之后，刚好能支配 b 的那个最小数。a 已经支配 b 时，这个数是负的。",
        "个体的适应度是对种群中所有其他人的 -exp(-I(对方, 自己)/κ) 求和。被很多人支配的点，I 为负且绝对值大，适应度会很差。环境选择反复删掉适应度最差的，并更新剩下的人的分数。"
      ],
      "formula": {
        "tex": "I_{\\epsilon^+}(a,b)=\\max_k (a_k-b_k)",
        "caption": "最小化问题。I 为负表示 a 在每个目标上都比 b 好至少 |I|。κ 控制指标差多少才拉开适应度。"
      }
    },
    {
      "title": "κ 是尺度",
      "paragraphs": [
        "κ 太大，指数几乎是平的，谁被删差不太多。κ 太小，一点点指标差就决定生死，前沿的分布会抖。目标的数值范围差一个量级时，应先把目标缩放到相近区间，否则 ε 只反映数值大的那个目标。",
        "示例在 ZDT1 上用 ε 指标，κ = 0.05。子代由高斯扰动产生，环境和父代一起按适应度截断回原种群大小。"
      ]
    },
    {
      "title": "和 SMS-EMOA",
      "paragraphs": [
        "SMS-EMOA 的指标是超体积贡献，必须对着一个参考点。IBEA 的指标是任意二元比较，ε 指标不需要参考点，但也不直接优化超体积。想要超体积就用 SMS-EMOA；想换别的指标，IBEA 的壳子可以留着。"
      ]
    }
  ],
  "pros": [
    "指标可以更换，选择框架不用重写。",
    "ε 指标不需要参考点。",
    "被支配的点会得到很差的适应度，不用单独做非支配排序。"
  ],
  "cons": [
    "ε 指标对目标的尺度敏感。",
    "每次删除都要更新适应度，种群大时比一次排序贵。"
  ],
  "pitfalls": [
    {
      "title": "I(a, b) 和 I(b, a) 用反",
      "detail": "适应度里是「别人对我」，写成「我对别人」会把好点删掉。"
    },
    {
      "title": "目标不缩放就用一个 κ",
      "detail": "一个目标在 0 到 1，另一个在 0 到 1000 时，ε 几乎只看后者。"
    }
  ],
  "knobs": [
    {
      "name": "κ",
      "hint": "0.05 是原文在归一化目标上的常用值。"
    },
    {
      "name": "指标",
      "hint": "加性 ε 最常见。换成超体积指标就接近 SMS-EMOA，但计算更重。"
    }
  ],
  "python": [
    {
      "filename": "ibea.py",
      "caption": "ZDT1 上的 IBEA。适应度由加性 ε 指标合成，删掉最差的直到种群回到原大小。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(7)\n\ndef objectives(x):\n    f1 = float(np.clip(x[0], 0, 1))\n    rest = np.clip(x[1:], 0, 1)\n    g = 1 + 9 * np.sum(rest) / max(len(rest), 1)\n    f2 = g * (1 - np.sqrt(f1 / g))\n    return np.array([f1, f2])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef hypervolume(fits):\n    front = [p for i, p in enumerate(fits) if not any(dominates(fits[j], p) for j in range(len(fits)) if j != i)]\n    front = sorted(front, key=lambda p: p[0])\n    ref = np.array([1.1, 1.1])\n    hv = 0.0\n    for i, p in enumerate(front):\n        nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n        hv += max(0.0, float(nxt - p[0])) * max(0.0, float(ref[1] - p[1]))\n    return hv\n\ndef fitness(fits):\n    n = len(fits)\n    scores = np.zeros(n)\n    for i in range(n):\n        for j in range(n):\n            if i == j:\n                continue\n            eps = float(np.max(fits[j] - fits[i]))\n            scores[i] += -np.exp(-eps / 0.05)\n    return scores\n\npop = 16\nX = rng.random((pop, 4))\nfor _ in range(20):\n    kids = []\n    for _k in range(pop):\n        y = X[int(rng.integers(0, pop))].copy()\n        j = int(rng.integers(0, 4))\n        y[j] = np.clip(y[j] + rng.normal(scale=0.12), 0, 1)\n        kids.append(y)\n    union = np.vstack([X, kids])\n    fits = [objectives(x) for x in union]\n    while len(union) > pop:\n        scores = fitness(fits)\n        drop = int(np.argmin(scores))\n        union = np.delete(union, drop, axis=0)\n        fits.pop(drop)\n    X = union\nprint(\"best\", round(hypervolume([objectives(x) for x in X]), 6))\n"
    }
  ],
  "related": [
    "sms-emoa",
    "nsga2",
    "spea2"
  ],
  "sources": [
    "Zitzler, E., Künzli, S. Indicator-based selection in multiobjective search. PPSN, 2004."
  ]
},
{
  "id": "mopso",
  "name": "多目标粒子群",
  "nameEn": "Multi-objective Particle Swarm Optimization",
  "summary": "粒子仍用速度更新，但全局最好改成从外部档案里挑一个引导者。档案只保留互不支配的解。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "MOPSO",
    "多目标粒子群"
  ],
  "principle": [
    {
      "title": "引导者来自档案",
      "paragraphs": [
        "单目标粒子群有一个 g。多目标没有唯一最好。Coello 等人用一个外部档案存放目前的非支配解。每个粒子更新速度时，从档案里选一个引导者，通常偏向档案里比较稀疏的区域，这样粒子会被拉向前沿的不同段落。",
        "个体最优也要改比较方式。新位置若支配旧的个体最优，就替换；若互不支配，可以按概率替换，避免粒子永远钉在第一次找到的折中上。速度公式本身仍是惯性加个体最优加引导者。"
      ],
      "formula": {
        "tex": "v \\leftarrow w v + c_1 r_1 (p-x) + c_2 r_2 (g_{\\mathrm{archive}}-x)",
        "caption": "g_archive 是本粒子本代从非支配档案中选出的引导者，不是唯一全局最优。"
      }
    },
    {
      "title": "档案会膨胀",
      "paragraphs": [
        "新点不被档案中任何点支配，就把被它支配的旧点删掉，再把自己放进去。档案不加限制会越来越大。常用网格或拥挤距离，超过容量时删掉最密的区域。示例把档案限制在 20 个，按拥挤程度保留。",
        "没有变异时，粒子群在多目标上容易整群贴到前沿的一个点。示例在速度之外以小概率做一次坐标扰动。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "ZDT1，16 个粒子，惯性 0.4。引导者在档案的较稀疏一端随机选取。打印档案的超体积。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "已有粒子群代码时，改比较和档案就能做多目标。",
    "档案直接就是输出的前沿。",
    "稀疏区域当引导者，有利于铺开。"
  ],
  "cons": [
    "档案维护比一个 g 复杂。",
    "不加扰动时容易早熟到前沿的局部一段。"
  ],
  "pitfalls": [
    {
      "title": "仍用单目标的一个 g",
      "detail": "那是把多目标加总或只看一个目标，不是 MOPSO。"
    },
    {
      "title": "个体最优用加权和更新",
      "detail": "会把粒子群变回单目标。支配关系或概率替换才和多目标一致。"
    }
  ],
  "knobs": [
    {
      "name": "档案容量",
      "hint": "想要更密的前沿就加大。示例 20。"
    },
    {
      "name": "惯性",
      "hint": "多目标上不宜太大，否则粒子冲过前沿。"
    }
  ],
  "python": [
    {
      "filename": "mopso.py",
      "caption": "ZDT1 上的 MOPSO。外部档案保存非支配解，粒子的社会项指向档案中较稀疏的成员。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(8)\n\ndef objectives(x):\n    f1 = float(np.clip(x[0], 0, 1))\n    rest = np.clip(x[1:], 0, 1)\n    g = 1 + 9 * np.sum(rest) / max(len(rest), 1)\n    f2 = g * (1 - np.sqrt(f1 / g))\n    return np.array([f1, f2])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef hypervolume(fits):\n    front = [p for i, p in enumerate(fits) if not any(dominates(fits[j], p) for j in range(len(fits)) if j != i)]\n    front = sorted(front, key=lambda p: p[0])\n    ref = np.array([1.1, 1.1])\n    hv = 0.0\n    for i, p in enumerate(front):\n        nxt = front[i + 1][0] if i + 1 < len(front) else ref[0]\n        hv += max(0.0, float(nxt - p[0])) * max(0.0, float(ref[1] - p[1]))\n    return hv\n\nn, dim = 16, 4\nX = rng.random((n, dim))\nV = rng.normal(scale=0.05, size=(n, dim))\nP = X.copy()\nPf = [objectives(x) for x in P]\narchive = [X[0].copy()]\nAf = [Pf[0]]\nfor _ in range(45):\n    for i in range(n):\n        if len(Af) == 1:\n            guide = archive[0]\n        else:\n            order = np.argsort([p[0] for p in Af])\n            guide = archive[int(order[int(rng.integers(0, max(1, len(order) // 3)))])]\n        r1, r2 = rng.random(dim), rng.random(dim)\n        V[i] = 0.4 * V[i] + 1.4 * r1 * (P[i] - X[i]) + 1.4 * r2 * (guide - X[i])\n        X[i] = np.clip(X[i] + V[i], 0, 1)\n        if rng.random() < 0.15:\n            j = int(rng.integers(0, dim))\n            X[i, j] = np.clip(X[i, j] + rng.normal(scale=0.05), 0, 1)\n        fit = objectives(X[i])\n        if dominates(fit, Pf[i]) or (not dominates(Pf[i], fit) and rng.random() < 0.5):\n            P[i], Pf[i] = X[i].copy(), fit\n        if not any(dominates(old, fit) for old in Af):\n            keep = [(a, f) for a, f in zip(archive, Af) if not dominates(fit, f)]\n            archive = [a for a, _f in keep] + [X[i].copy()]\n            Af = [f for _a, f in keep] + [fit]\n            if len(archive) > 20:\n                order = np.argsort([p[0] for p in Af])\n                mid = order[2:-2] if len(order) > 6 else order[:20]\n                archive = [archive[k] for k in mid[:20]]\n                Af = [Af[k] for k in mid[:20]]\nprint(\"best\", round(hypervolume(Af), 6))\n"
    }
  ],
  "related": [
    "pso",
    "nsga2",
    "spea2"
  ],
  "sources": [
    "Coello Coello, C. A., Pulido, G. T., Lechuga, M. S. Handling multiple objectives with particle swarm optimization. IEEE Transactions on Evolutionary Computation, 2004."
  ]
},
{
  "id": "paes",
  "name": "PAES",
  "nameEn": "Pareto Archived Evolution Strategy",
  "summary": "只有一个父代。变异得到子代后，用一份非支配档案和网格拥挤度决定留父代还是留子代。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "PAES",
    "(1+1) 多目标",
    "帕累托存档"
  ],
  "principle": [
    {
      "title": "一个当前解加一份档案",
      "paragraphs": [
        "Knowles 和 Corne 不想维护一个大种群。当前只有一个解，变异得到候选。若候选支配当前解，就换成候选，并把它放进档案，删掉档案里被它支配的成员。若当前解支配候选，候选丢掉。",
        "两者互不支配时，看档案。候选若被档案里某点支配，丢掉。否则放进档案，再比较它所在的网格格和当前解的网格格谁更挤。更空的那个留下当新的当前解。网格把目标空间划成小格，格里点数就是拥挤度。"
      ],
      "formula": {
        "tex": "\\text{接受候选，若它所在格的档案点数} \\le \\text{当前格}",
        "caption": "只在父代和子代互不支配、且候选没被档案支配时用这条规则。"
      }
    },
    {
      "title": "和 NSGA-II 的种群",
      "paragraphs": [
        "NSGA-II 每代重组一整群。PAES 每步只有一次变异，多样性全靠档案把搜索从拥挤的格子里推开。档案太小，前沿只能留下几个点；网格太粗，拥挤度分不出差别。",
        "示例在 ZDT1 上从随机点出发，多项式式的高斯变异，档案最多 20 个。打印档案的超体积。"
      ]
    },
    {
      "title": "局部搜索的多目标版",
      "paragraphs": [
        "它更像带档案的 (1+1) 进化策略，而不是遗传算法。景观多峰、一次变异走不出盆地时，它不会比种群算法更容易换地方。预算很少、只想维护一条当前折中时，它很合适。"
      ]
    }
  ],
  "pros": [
    "内存里主要是档案，没有交叉种群。",
    "拥挤度用网格，实现比拥挤距离短。",
    "每步只评价一个新解，预算好控制。"
  ],
  "cons": [
    "只有变异，没有重组，相关变量要靠步长自己撞上。",
    "网格分辨率是额外参数。"
  ],
  "pitfalls": [
    {
      "title": "互不支配时总是接受子代",
      "detail": "档案会堆在前沿的一个点附近。必须看格子里已有多少点。"
    },
    {
      "title": "档案不删除被支配点",
      "detail": "输出里会混进已经变差的旧折中。"
    }
  ],
  "knobs": [
    {
      "name": "档案容量",
      "hint": "想要的前沿点数。示例 20。"
    },
    {
      "name": "网格份数",
      "hint": "每一维分成多少格。太少则拥挤度恒为 1。"
    }
  ],
  "python": [
    {
      "filename": "paes.py",
      "caption": "ZDT1 上的 PAES。一个当前解加非支配档案，互不支配时偏好更空的目标网格。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(9)\n\ndef objectives(x):\n    f1 = float(x[0])\n    g = 1 + 9 * np.sum(x[1:]) / (len(x) - 1)\n    return np.array([f1, g * (1 - np.sqrt(f1 / g))])\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef cell(fit):\n    return tuple(int(np.clip(v, 0, 0.999) * 8) for v in fit)\n\ncurrent = rng.random(4)\ncur_f = objectives(current)\narchive = [current.copy()]\naf = [cur_f]\nfor _ in range(120):\n    child = current.copy()\n    j = int(rng.integers(0, 4))\n    child[j] = np.clip(child[j] + rng.normal(scale=0.15), 0, 1)\n    fit = objectives(child)\n    if dominates(cur_f, fit):\n        continue\n    if any(dominates(old, fit) for old in af):\n        continue\n    keep = [(a, f) for a, f in zip(archive, af) if not dominates(fit, f)]\n    archive = [a for a, _f in keep] + [child.copy()]\n    af = [f for _a, f in keep] + [fit]\n    if len(archive) > 20:\n        counts = {}\n        for f in af:\n            counts[cell(f)] = counts.get(cell(f), 0) + 1\n        victim = int(np.argmax([counts[cell(f)] for f in af]))\n        archive.pop(victim)\n        af.pop(victim)\n    counts = {}\n    for f in af:\n        counts[cell(f)] = counts.get(cell(f), 0) + 1\n    if dominates(fit, cur_f) or counts[cell(fit)] <= counts.get(cell(cur_f), 0):\n        current, cur_f = child, fit\nfront = [p for i, p in enumerate(af) if not any(dominates(af[j], p) for j in range(len(af)) if j != i)]\nfront = sorted(front, key=lambda p: p[0])\nhv = 0.0\nfor i, p in enumerate(front):\n    nxt = front[i + 1][0] if i + 1 < len(front) else 1.1\n    hv += max(0.0, nxt - p[0]) * max(0.0, 1.1 - p[1])\nprint(\"best\", round(hv, 6))\n"
    }
  ],
  "related": [
    "nsga2",
    "sms-emoa",
    "one-plus-one"
  ],
  "sources": [
    "Knowles, J. D., Corne, D. W. Approximating the nondominated front using the Pareto Archived Evolution Strategy. Evolutionary Computation, 2000."
  ]
},
{
  "id": "nsga3",
  "name": "NSGA-III",
  "nameEn": "NSGA-III",
  "summary": "很多目标时拥挤距离失效。NSGA-III 仍做非支配排序，但在临界层上按预先铺好的参考点名额来留人。",
  "family": "多目标进化",
  "tasks": [
    "multi",
    "large",
    "continuous"
  ],
  "libraries": [
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "NSGA-III",
    "参考点",
    "many-objective"
  ],
  "principle": [
    {
      "title": "参考点代替拥挤距离",
      "paragraphs": [
        "三个以上目标时，种群很快几乎全体互不支配，拥挤距离分不出谁该留。Deb 和 Jain 在目标空间里预先放一组参考点，常用 Das–Dennis 在单纯形上的均匀格点。个体归一化之后，关联到离它最近的那条参考方向。",
        "环境选择先按非支配层整层填入。最后一层放不下时，优先补充那些关联人数还很少的参考点，让每个方向上都有人，而不是挤在容易到达的那一角。"
      ],
      "formula": {
        "tex": "d(f,\\lambda)=\\left\\|f-\\frac{f\\cdot\\lambda}{\\lambda\\cdot\\lambda}\\lambda\\right\\|",
        "caption": "f 是归一化后的目标向量，λ 是参考方向。距离是到这条射线的垂直距离。"
      }
    },
    {
      "title": "归一化要用理想点和极值点",
      "paragraphs": [
        "各目标先减去目前的最小值。再估计每一维的极值，把目标除到大约 [0, 1]，否则数值大的目标会独占距离。示例在 DTLZ2 上，三个目标，帕累托面是单位球的第一卦限，所以归一化之后点的长度应接近 1。",
        "参考点个数通常等于种群大小。Das–Dennis 在 3 目标、每边 4 段时有 15 个点。示例就用这 15 个点当种群规模。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "DTLZ2，决策变量 6 维，3 个目标。高斯变异加非支配排序，临界层按参考点名额截断。打印第一层目标向量长度相对 1 的平均绝对偏差，越小说明越贴在球面上。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "目标变多时仍有沿着参考方向的选择压力。",
    "前沿的形状可以由参考点设计，而不只靠拥挤距离碰运气。",
    "和 NSGA-II 共用非支配排序，临界层的规则是主要差别。"
  ],
  "cons": [
    "参考点铺不满凹陷或断开的前沿时，有的方向没有解。",
    "归一化的极值点估计不稳时，关联会偏。"
  ],
  "pitfalls": [
    {
      "title": "参考点个数远小于种群",
      "detail": "多个个体挤在同一方向，名额机制退化。"
    },
    {
      "title": "不做归一化",
      "detail": "目标尺度不同时，距离几乎只看最大的那个目标。"
    }
  ],
  "knobs": [
    {
      "name": "分割数 p",
      "hint": "3 目标时 p=4 得到 15 个参考点。p 越大前沿越密，种群也要跟着大。"
    },
    {
      "name": "归一化",
      "hint": "至少减去理想点。极值点很噪时可以改用迄今见到的最大值。"
    }
  ],
  "python": [
    {
      "filename": "nsga3.py",
      "caption": "三目标 DTLZ2。15 个 Das–Dennis 参考点，临界层按关联名额保留。打印前沿相对单位球面的偏差。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(10)\n\ndef dtlz2(x):\n    g = np.sum((x[2:] - 0.5) ** 2)\n    f1 = (1 + g) * np.cos(x[0] * np.pi / 2) * np.cos(x[1] * np.pi / 2)\n    f2 = (1 + g) * np.cos(x[0] * np.pi / 2) * np.sin(x[1] * np.pi / 2)\n    f3 = (1 + g) * np.sin(x[0] * np.pi / 2)\n    return np.array([f1, f2, f3])\n\ndef refs(parts=4):\n    points = []\n    for i in range(parts + 1):\n        for j in range(parts + 1 - i):\n            k = parts - i - j\n            points.append(np.array([i, j, k], dtype=float) / parts)\n    return points\n\ndef dominates(a, b):\n    return np.all(a <= b) and np.any(a < b)\n\ndef fronts_of(fits):\n    pool = list(range(len(fits)))\n    layers = []\n    while pool:\n        layer = [i for i in pool if not any(dominates(fits[j], fits[i]) for j in pool if j != i)]\n        layers.append(layer)\n        pool = [i for i in pool if i not in layer]\n    return layers\n\ndirections = refs()\npop = len(directions)\nX = rng.random((pop, 6))\nfor _ in range(25):\n    kids = []\n    for _k in range(pop):\n        y = X[int(rng.integers(0, pop))].copy()\n        j = int(rng.integers(0, 6))\n        y[j] = np.clip(y[j] + rng.normal(scale=0.15), 0, 1)\n        kids.append(y)\n    union = np.vstack([X, kids])\n    fits = [dtlz2(x) for x in union]\n    ideal = np.min(fits, axis=0)\n    nadir = np.max(fits, axis=0)\n    span = np.maximum(nadir - ideal, 1e-9)\n    normed = [(f - ideal) / span for f in fits]\n    assoc = []\n    for f in normed:\n        dists = []\n        for lam in directions:\n            proj = np.dot(f, lam) / (np.dot(lam, lam) + 1e-12)\n            dists.append(np.linalg.norm(f - proj * lam))\n        assoc.append(int(np.argmin(dists)))\n    layers = fronts_of(fits)\n    chosen = []\n    for layer in layers:\n        if len(chosen) + len(layer) <= pop:\n            chosen.extend(layer)\n        else:\n            niche = {i: 0 for i in range(len(directions))}\n            for idx in chosen:\n                niche[assoc[idx]] += 1\n            rest = layer[:]\n            while len(chosen) < pop and rest:\n                rare = min(niche.values())\n                candidates = [d for d, c in niche.items() if c == rare]\n                direction = int(candidates[int(rng.integers(0, len(candidates)))])\n                members = [i for i in rest if assoc[i] == direction]\n                if not members:\n                    niche[direction] = 10**6\n                    continue\n                pick = members[int(rng.integers(0, len(members)))]\n                chosen.append(pick)\n                rest.remove(pick)\n                niche[direction] += 1\n            break\n    X = union[chosen[:pop]]\nfinal = [dtlz2(x) for x in X]\nlayer = fronts_of(final)[0]\nnorms = [np.linalg.norm(final[i]) for i in layer]\nprint(\"best\", round(float(np.mean(np.abs(np.array(norms) - 1))), 6))\n"
    }
  ],
  "related": [
    "nsga2",
    "moead",
    "sms-emoa"
  ],
  "sources": [
    "Deb, K., Jain, H. An evolutionary many-objective optimization algorithm using reference-point-based nondominated sorting approach, part I. IEEE Transactions on Evolutionary Computation, 2014."
  ]
},
{
  "id": "basin-hopping",
  "name": "盆地跳跃",
  "nameEn": "Basin-Hopping",
  "summary": "每次先把扰动后的点用局部最小化收到盆地底部，再只在这些局部极小之间做 Metropolis 接受。",
  "family": "局部搜索",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "SciPy basinhopping",
    "纯 NumPy"
  ],
  "aliases": [
    "basin-hopping",
    "盆地跳跃",
    "Wales"
  ],
  "principle": [
    {
      "title": "变换后的景观",
      "paragraphs": [
        "Wales 和 Doye 把连续景观换成「每个点所属盆地的极小值」。对当前点做一次随机扰动，然后用局部最小化收到最近的极小，得到的能量才拿去和上一个极小比。接受仍用 Metropolis：变好一定走，变差按温度接受。",
        "于是算法不在碗的内壁上爬，它只在碗和碗之间跳。局部最小化把同一个盆地里的细节消掉，温度只用来决定要不要换一个盆地。这和迭代局部搜索是同一类想法，局部最小化在连续可微函数上通常用拟牛顿或单纯形。"
      ],
      "formula": {
        "tex": "E(x)=\\min_{y \\in \\mathrm{basin}(x)} f(y)",
        "caption": "接受准则比较的是 E，不是扰动点本身的 f。示例的局部最小化是 Nelder–Mead。"
      }
    },
    {
      "title": "温度和步长各管一件事",
      "paragraphs": [
        "扰动步长决定能不能跳出当前盆地。太小，局部最小化又回到同一个极小。温度决定差的极小能不能被接受。SciPy 的 basinhopping 把这两件事分开，还可以按接受率自动改步长。",
        "示例在二维 Rastrigin 上做盆地跳跃。全局最小是 0。局部最小化用一个短的 Nelder–Mead，温度固定。打印见过的最好极小值。"
      ]
    },
    {
      "title": "Nelder–Mead 不是另一个元启发式",
      "paragraphs": [
        "单纯形的反射、扩张、收缩是确定性的直接搜索，用来当盆地跳跃的内层。它自己没有温度，也没有种群。单独拿它解多峰函数，会停在出发的那个盆地里。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "比较发生在局部极小之间，碗的内壁不会浪费接受判定。",
    "连续可微和只可计算函数值都能做，只要内层局部搜索能跑。",
    "SciPy 有现成实现，示例用 NumPy 写出内层是为了看清两层。"
  ],
  "cons": [
    "每次跳跃都要一次局部最小化，评价次数比看起来的跳跃次数多。",
    "局部搜索若很弱，变换后的景观仍是崎岖的，温度不好设。"
  ],
  "pitfalls": [
    {
      "title": "用扰动点的函数值做 Metropolis",
      "detail": "那就只是带局部搜索的退火，不是盆地跳跃。应比较局部极小的能量。"
    },
    {
      "title": "步长小于盆地宽度",
      "detail": "每次都落回同一个极小，温度再高也没有新盆地可接受。"
    }
  ],
  "knobs": [
    {
      "name": "扰动步长",
      "hint": "应大于盆地的典型宽度，小于整个搜索域。"
    },
    {
      "name": "温度",
      "hint": "按相邻极小的能量差来设。Rastrigin 上相邻极小往往只差几个单位。"
    }
  ],
  "python": [
    {
      "filename": "basin_hopping.py",
      "caption": "二维 Rastrigin。扰动后用 Nelder–Mead 收到局部极小，再按极小值做 Metropolis。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(11)\n\ndef f(x):\n    return float(np.sum(x * x - 10 * np.cos(2 * np.pi * x) + 10))\n\ndef nelder_mead(x0):\n    dim = len(x0)\n    simplex = [np.array(x0, dtype=float)]\n    for i in range(dim):\n        y = np.array(x0, dtype=float)\n        y[i] += 0.2\n        simplex.append(y)\n    for _ in range(20):\n        simplex.sort(key=f)\n        centroid = np.mean(simplex[:-1], axis=0)\n        worst = simplex[-1]\n        reflected = centroid + (centroid - worst)\n        if f(simplex[0]) <= f(reflected) < f(simplex[-2]):\n            simplex[-1] = reflected\n        elif f(reflected) < f(simplex[0]):\n            expanded = centroid + 2 * (centroid - worst)\n            simplex[-1] = expanded if f(expanded) < f(reflected) else reflected\n        else:\n            contracted = centroid + 0.5 * (worst - centroid)\n            if f(contracted) < f(worst):\n                simplex[-1] = contracted\n            else:\n                best = simplex[0]\n                simplex = [best + 0.5 * (p - best) for p in simplex]\n    return min(simplex, key=f)\n\nx = nelder_mead(rng.uniform(-3, 3, size=2))\nbest = f(x)\ntemperature = 1.5\nfor _ in range(25):\n    trial = nelder_mead(x + rng.normal(scale=1.2, size=2))\n    delta = f(trial) - f(x)\n    if delta < 0 or rng.random() < np.exp(-delta / temperature):\n        x = trial\n    best = min(best, f(x))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "simulated-annealing",
    "iterated-local-search",
    "hill-climbing"
  ],
  "sources": [
    "Wales, D. J., Doye, J. P. K. Global optimization by basin-hopping and the lowest energy structures of Lennard-Jones clusters containing up to 110 atoms. Journal of Physical Chemistry A, 1997."
  ]
},
{
  "id": "christofides",
  "name": "Christofides 算法",
  "nameEn": "Christofides Algorithm",
  "summary": "欧氏旅行商的构造：最小生成树，再给奇度顶点配一个最小权完美匹配，走欧拉回路并抄近路。最坏不超过最优的 1.5 倍。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy",
    "NetworkX"
  ],
  "aliases": [
    "Christofides",
    "克里斯托菲德斯",
    "1.5 近似"
  ],
  "principle": [
    {
      "title": "三块拼一条回路",
      "paragraphs": [
        "欧氏距离满足三角不等式。Christofides 先求完全图的最小生成树，树的代价不超过最优回路。树上奇度顶点的个数一定是偶数。再在这些奇度顶点上求一个最小权完美匹配，匹配的代价不超过最优回路的一半，因为最优回路可以拆成两个完美匹配。",
        "把树的边和匹配的边叠在一起，每个顶点的度都变成偶数，于是存在一条欧拉回路，每条边恰好走一次。欧拉回路会重复经过城市。按第一次出现的顺序把重复城市删掉，三角不等式保证抄近路不会变长。"
      ],
      "formula": {
        "tex": "L \\le L_{\\mathrm{MST}} + L_{\\mathrm{matching}} \\le 1.5\\, L^{\\star}",
        "caption": "只在满足三角不等式的距离上成立。任意距离矩阵没有这个倍数。"
      }
    },
    {
      "title": "匹配是算法里唯一费事的一步",
      "paragraphs": [
        "城市少时，奇度顶点通常不超过十个，完美匹配可以递归枚举。城市一多要用 Blossom 算法。示例的 10 个点在平面上，距离是欧氏距离，奇度点的匹配用穷举。",
        "抄近路之后的回路是合法的旅行商回路，但不是 2-opt 局部最优。它的价值是有最坏情况界，适合当改进算法的起点，也适合当「没有界的启发式到底离 1.5 倍有多远」的参照。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "10 个平面城市。Kruskal 求最小生成树，奇度点做最小权完美匹配，Hierholzer 走欧拉回路，再按首次出现删重复。打印抄近路之后的回路长度。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ],
      "steps": [
        "求欧氏完全图的最小生成树。",
        "找出奇度顶点并求最小权完美匹配。",
        "在树边加匹配边的多重图上走欧拉回路。",
        "按第一次访问的顺序删掉重复城市。"
      ]
    }
  ],
  "pros": [
    "满足三角不等式时有 1.5 倍的最坏情况界。",
    "构造是确定的，不靠随机种子。",
    "给局部搜索一个已经不差的起点。"
  ],
  "cons": [
    "界依赖三角不等式，非对称或任意距离上不成立。",
    "最小权完美匹配在大图上比最近邻贵得多。"
  ],
  "pitfalls": [
    {
      "title": "跳过匹配，只在树上深度优先",
      "detail": "那是两倍近似的树加倍，不是 Christofides，界是 2 而不是 1.5。"
    },
    {
      "title": "在非欧氏矩阵上仍声称 1.5 倍",
      "detail": "抄近路可能变长，倍数证明用了三角不等式。"
    }
  ],
  "knobs": [
    {
      "name": "匹配算法",
      "hint": "奇度点少可以穷举。多了必须用 Blossom，否则这一步会成为瓶颈。"
    },
    {
      "name": "抄近路的方向",
      "hint": "欧拉回路的起点不影响城市集合，但实现时要保证每个城市第一次出现就被留下。"
    }
  ],
  "python": [
    {
      "filename": "christofides.py",
      "caption": "10 个欧氏城市。最小生成树、奇度点匹配、欧拉回路、抄近路。打印最终回路长度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef kruskal():\n    edges = sorted((D[i, j], i, j) for i in range(n) for j in range(i + 1, n))\n    parent = list(range(n))\n\n    def find(a):\n        while parent[a] != a:\n            parent[a] = parent[parent[a]]\n            a = parent[a]\n        return a\n\n    tree = []\n    for w, i, j in edges:\n        a, b = find(i), find(j)\n        if a != b:\n            parent[a] = b\n            tree.append((i, j))\n    return tree\n\ntree = kruskal()\ndegree = [0] * n\nfor i, j in tree:\n    degree[i] += 1\n    degree[j] += 1\nodd = [i for i in range(n) if degree[i] % 2]\n\ndef best_matching(nodes):\n    nodes = list(nodes)\n    best = [1e9, []]\n\n    def rec(left, cost, pairs):\n        if cost >= best[0]:\n            return\n        if not left:\n            best[0], best[1] = cost, pairs[:]\n            return\n        a = left[0]\n        for k in range(1, len(left)):\n            b = left[k]\n            rest = [x for x in left if x != a and x != b]\n            rec(rest, cost + D[a, b], pairs + [(a, b)])\n\n    rec(nodes, 0.0, [])\n    return best[1]\n\nmulti = tree + best_matching(odd)\nadj = {i: [] for i in range(n)}\nfor i, j in multi:\n    adj[i].append(j)\n    adj[j].append(i)\nstack, circuit = [0], []\nwhile stack:\n    u = stack[-1]\n    if adj[u]:\n        v = adj[u].pop()\n        adj[v].remove(u)\n        stack.append(v)\n    else:\n        circuit.append(stack.pop())\nseen, tour = set(), []\nfor city in circuit:\n    if city not in seen:\n        seen.add(city)\n        tour.append(city)\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "nearest-neighbor",
    "two-opt",
    "insertion"
  ],
  "sources": [
    "Christofides, N. Worst-case analysis of a new heuristic for the travelling salesman problem. Carnegie Mellon University, Management Sciences Research Report 388, 1976."
  ]
},
{
  "id": "sweep",
  "name": "扫描算法",
  "nameEn": "Sweep Algorithm",
  "summary": "以仓库为原点按极角给客户排序，再沿这个顺序把客户装进路线，容量满了就换下一辆车。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "扫描法",
    "sweep",
    "Gillett-Miller"
  ],
  "principle": [
    {
      "title": "先角度，后容量",
      "paragraphs": [
        "Gillett 和 Miller 把车辆路径想成从仓库射出的一圈扇形。计算每个客户相对仓库的极角，按角度排序。从某个起始角开始，顺着圈把客户逐个放进当前路线，载重再加就会超容量时，封上当前路线，新开一辆车。",
        "同一角度顺序上，换一个起始客户就会得到不同的切分。可以把每个客户都当一次起点，留下总长度最短的那组路线。路线内部的顺序在扫描法里通常就是角度顺序，还可以再对每条路线单独做 2-opt，那已经是后面的改进。"
      ],
      "formula": {
        "tex": "\\theta_i=\\mathrm{atan2}(y_i-y_0, x_i-x_0)",
        "caption": "仓库是 (x0, y0)。角度相同的客户再按距离排序，避免顺序随实现乱变。"
      }
    },
    {
      "title": "和节约算法",
      "paragraphs": [
        "Clarke–Wright 看的是两两合并能省多少路。扫描法看的是几何上是否挨在同一个方向。客户均匀撒在仓库周围时，扫描法很快得到互不交叉的扇形；客户挤在少数几个团里时，角度顺序会把一个团拆到两辆车上，节约算法往往更好。",
        "示例把 0 号点当仓库，其余点当需求为 1 的客户，容量 3。打印路线条数和总长度。条数至少是客户数除以容量向上取整。"
      ]
    },
    {
      "title": "它不优化路线内部",
      "paragraphs": [
        "扫描法决定的是分组。组内如果严格按角度连接，可能还有交叉或回头。组定了以后，每条路线是一个小的旅行商，可以用插入或 2-opt 再压。示例为了看清扫描本身，组内就按角度顺序走。"
      ]
    }
  ],
  "pros": [
    "几何意义直接，扇形路线不容易互相交叉。",
    "一次排序就得到满足容量的分组。",
    "换起始角可以得到好几组方案。"
  ],
  "cons": [
    "只适用于有坐标的平面问题，纯距离矩阵没有角度。",
    "团状客户会被角度切碎。"
  ],
  "pitfalls": [
    {
      "title": "仓库不在坐标原点还用原始坐标的 atan2",
      "detail": "角度必须相对仓库，否则排序和配送方向无关。"
    },
    {
      "title": "容量只数客户、忽略需求",
      "detail": "需求不等时，累加的是需求不是人数。"
    }
  ],
  "knobs": [
    {
      "name": "起始角",
      "hint": "每个客户做一次起点，取总长度最短的。"
    },
    {
      "name": "组内是否再优化",
      "hint": "扫描只负责分组。要更短就把每条路线交给 2-opt。"
    }
  ],
  "python": [
    {
      "filename": "sweep.py",
      "caption": "0 号点为仓库，其余客户需求 1、容量 3。按相对仓库的极角扫描装车。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndepot = xy[0]\ncustomers = list(range(1, n))\nangles = np.arctan2(xy[customers, 1] - depot[1], xy[customers, 0] - depot[0])\norder = [customers[i] for i in np.argsort(angles)]\nroutes, route, load = [], [], 0\ncap = 3\nfor city in order:\n    if load + 1 > cap:\n        routes.append(route)\n        route, load = [], 0\n    route.append(city)\n    load += 1\nif route:\n    routes.append(route)\nlength = 0.0\nfor route in routes:\n    prev = 0\n    for city in route:\n        length += D[prev, city]\n        prev = city\n    length += D[prev, 0]\nprint(\"routes\", len(routes))\nprint(\"best\", round(length, 6))\n"
    }
  ],
  "related": [
    "clarke-wright",
    "insertion",
    "alns"
  ],
  "sources": [
    "Gillett, B. E., Miller, L. R. A heuristic algorithm for the vehicle-dispatch problem. Operations Research, 1974."
  ]
},
{
  "id": "d-star-lite",
  "name": "D* Lite",
  "nameEn": "D* Lite",
  "summary": "从目标往起点搜索。边上的代价变了以后，只把受影响的格子重新放进优先队列，不必把整张图再搜一遍。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "D* Lite",
    "增量式启发式搜索"
  ],
  "principle": [
    {
      "title": "rhs 和 g",
      "paragraphs": [
        "Koenig 和 Likhachev 让搜索从目标走向起点。g(s) 是上一次算好的、从 s 到目标的代价估计，rhs(s) 是根据后继目前的 g 算出来的一步前瞻。两者相等时，s 是局部一致的，不必再展开。",
        "优先队列里的键是 min(g, rhs) 加上到当前起点的启发式，再加一个平局项 min(g, rhs)。启发式用曼哈顿距离，并且可采纳，所以队列顶比起点的键还大、而且起点已经一致时，就可以停。"
      ],
      "formula": {
        "tex": "\\mathrm{rhs}(s)=\\min_{s'} \\big(c(s,s')+g(s')\\big)",
        "caption": "目标的 rhs 固定为 0。其他格子的 rhs 由后继里最便宜的那一步决定。"
      }
    },
    {
      "title": "代价改变时只修补",
      "paragraphs": [
        "某条边变贵或被堵住，就更新受影响格子的 rhs，不一致的放进队列，过于一致的也要放进去把旧的 g 作废。然后重新跑 ComputeShortestPath，直到起点再次一致。机器人如果还没动，km 保持 0；机器人移动了，要把启发式的原点从旧起点换到新起点，km 加上两者的启发距离。",
        "示例先在带障碍的网格上求出到右下角的最短路，再把路上的一个空格堵上，只更新这个格子，第二次搜索得到一条绕开它的路。打印重规划后的步数。"
      ]
    },
    {
      "title": "和每次重跑 A*",
      "paragraphs": [
        "改动很少时，D* Lite 展开的格子集中在改动附近。改动把半张地图都翻掉时，它并不比从头 A* 便宜，队列里照样会灌进大量不一致的格子。它省的是「没变的那部分」，不是每一次重规划的最坏情况。"
      ]
    }
  ],
  "pros": [
    "地图局部变化时不必从头搜索。",
    "启发式仍可采纳，重规划得到的仍是当前地图上的最短路。",
    "机器人移动时用 km 修正键，不必把 g 全部平移。"
  ],
  "cons": [
    "实现比 A* 容易把 g 和 rhs 写反。",
    "变化很大时，增量并没有优势。"
  ],
  "pitfalls": [
    {
      "title": "从起点往目标搜还叫 D* Lite",
      "detail": "后继和启发式的方向是朝目标的。方向反了，rhs 的定义对不上。"
    },
    {
      "title": "堵上格子后不把前驱重新入队",
      "detail": "旧的最短路会穿过新障碍，因为没人通知那些指过来的格子。"
    }
  ],
  "knobs": [
    {
      "name": "启发式",
      "hint": "四连通网格用曼哈顿距离。不可采纳时，增量结果也不再是最短路。"
    },
    {
      "name": "km",
      "hint": "起点不动就保持 0。起点变了才累加新旧起点的启发距离。"
    }
  ],
  "python": [
    {
      "filename": "dstar_lite.py",
      "caption": "先规划一条路，再堵上路上的一格，只更新受影响的 rhs。打印重规划后的步数。",
      "requires": "Python 标准库",
      "code": "import heapq\ngrid = [\n    [0, 0, 0, 0, 0, 0, 1, 0],\n    [0, 1, 1, 1, 0, 0, 1, 0],\n    [0, 0, 0, 1, 0, 0, 0, 0],\n    [0, 0, 0, 1, 0, 1, 1, 1],\n    [0, 0, 0, 0, 0, 0, 0, 0],\n    [1, 1, 1, 1, 1, 0, 0, 0],\n    [0, 0, 0, 0, 1, 0, 1, 0],\n    [0, 0, 0, 0, 1, 0, 0, 0],\n]\nstart, goal = (0, 0), (7, 7)\nmoves = [(1, 0), (-1, 0), (0, 1), (0, -1)]\n\ndef free(node):\n    r, c = node\n    return 0 <= r < 8 and 0 <= c < 8 and grid[r][c] == 0\n\ndef h(a, b=(0, 0)):\n    return abs(a[0] - b[0]) + abs(a[1] - b[1])\n\ndef neigh(node):\n    out = []\n    for dr, dc in moves:\n        nxt = (node[0] + dr, node[1] + dc)\n        if free(nxt) or nxt == goal:\n            out.append(nxt)\n    return out\n\ng = {}\nrhs = {}\nqueue = []\ncounter = 0\n\ndef key(s):\n    val = min(g.get(s, 1e9), rhs.get(s, 1e9))\n    return (val + h(start, s), val)\n\ndef push(s):\n    global counter\n    heapq.heappush(queue, (key(s), counter, s))\n    counter += 1\n\ndef update(u):\n    if u != goal:\n        rhs[u] = min((1 + g.get(v, 1e9) for v in neigh(u)), default=1e9)\n    if g.get(u, 1e9) != rhs.get(u, 1e9):\n        push(u)\n\ndef shortest():\n    while queue:\n        k, _, u = heapq.heappop(queue)\n        if k > key(u):\n            continue\n        if key(u) > key(start) and g.get(start, 1e9) == rhs.get(start, 1e9):\n            break\n        if g.get(u, 1e9) > rhs.get(u, 1e9):\n            g[u] = rhs[u]\n            for s in neigh(u):\n                update(s)\n        else:\n            g[u] = 1e9\n            update(u)\n            for s in neigh(u):\n                update(s)\n\ng[goal] = 1e9\nrhs[goal] = 0\npush(goal)\nshortest()\npath = [start]\nnode = start\nseen = set()\nwhile node != goal and node not in seen and len(path) < 40:\n    seen.add(node)\n    node = min(neigh(node), key=lambda v: 1 + g.get(v, 1e9))\n    path.append(node)\nblock = path[min(4, len(path) - 2)]\ngrid[block[0]][block[1]] = 1\ng.pop(block, None)\nrhs.pop(block, None)\nfor s in list(neigh(block)) + [block]:\n    if s != block:\n        update(s)\nshortest()\nprint(\"best\", int(g.get(start, 99)))\n"
    }
  ],
  "related": [
    "d-star",
    "a-star",
    "ida-star"
  ],
  "sources": [
    "Koenig, S., Likhachev, M. D* Lite. AAAI, 2002."
  ]
},
{
  "id": "d-star",
  "name": "D*",
  "nameEn": "D* Search",
  "summary": "Stentz 的增量式最短路：从目标向外维护每个格子到目标的代价，障碍出现时用升高和降低两种状态把改变传播开。",
  "family": "图搜索",
  "tasks": [
    "graph",
    "routing"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "D*",
    "Dynamic A*",
    "Stentz"
  ],
  "principle": [
    {
      "title": "代价指向目标",
      "paragraphs": [
        "D* 把 h(X) 定义成从 X 走到目标的估计代价，搜索从目标开始。每个状态还有一个键 k(X)，表示这个状态被放进开放表时 h 的最小值。k(X) 小于当前 h(X)，说明这个状态的代价升高过，邻居里可能还有人指着一条已经过时的路。",
        "处理一个状态时，若键小于 h，先尝试用更便宜的邻居把 h 降下来。然后根据 h 和键是否相等，把代价的升高或降低告诉邻居：邻居若还指着这条变贵的边，就要重新入队。"
      ],
      "formula": {
        "tex": "k(X)=\\min\\{h_{\\mathrm{old}}(X), h(X)\\}",
        "caption": "k < h 表示 RAISE，这个状态变贵了。k = h 表示 LOWER，代价是当前一致的。"
      }
    },
    {
      "title": "和 D* Lite",
      "paragraphs": [
        "D* Lite 用 rhs 和 g 两个数把「前瞻」和「已发布的代价」分开，实现更短，最优性相同。D* 是 1994 年的原算法，机器人导航文献里先出现的是它。两者都假设启发式可采纳，重规划得到的是新地图上的最短路。",
        "示例用同一张网格：先算到右下角的代价，再堵上初始路上的一格，把受影响的状态按升高处理后重新传播。打印新的起点代价。"
      ]
    },
    {
      "title": "什么时候不该用",
      "paragraphs": [
        "地图完全静态时，D* 的开放表操作比一次 A* 多，没有好处。只有边的代价会在行走过程中改变，增量传播才划算。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "局部改图时复用已经算过的到目标代价。",
    "RAISE 和 LOWER 把变贵和变便宜分开传播，不会把过时的短路径留在表里。",
    "是 D* Lite 的前身，读原论文时对得上状态名。"
  ],
  "cons": [
    "状态机比 D* Lite 难写对。",
    "改动很大时，传播范围接近整张图。"
  ],
  "pitfalls": [
    {
      "title": "堵路后只把障碍格标成不可走、不升高前驱",
      "detail": "前驱的 h 仍是旧的小数，机器人会走进新墙。"
    },
    {
      "title": "键永远等于 h",
      "detail": "那就分不出 RAISE。升高过的状态必须记住更小的旧键。"
    }
  ],
  "knobs": [
    {
      "name": "启发式",
      "hint": "本示例的传播用单位代价，启发式只用于和 A* 对照，不改变最优性所需的非负边权。"
    },
    {
      "name": "重规划频率",
      "hint": "每发现一个新障碍就传播一次。把几次改动攒起来再传播可以减少重复入队。"
    }
  ],
  "python": [
    {
      "filename": "dstar.py",
      "caption": "单位代价网格上的 D*。先算最短路，再升高被堵住的格子及其前驱，打印新的起点代价。",
      "requires": "Python 标准库",
      "code": "import heapq\ngrid = [[0] * 6 for _ in range(6)]\ngrid[2][1] = grid[2][2] = grid[2][3] = 1\nstart, goal = (0, 0), (5, 5)\nmoves = [(1, 0), (-1, 0), (0, 1), (0, -1)]\n\ndef free(node):\n    r, c = node\n    return 0 <= r < 6 and 0 <= c < 6 and grid[r][c] == 0\n\ndef neigh(node):\n    return [(node[0] + dr, node[1] + dc) for dr, dc in moves if free((node[0] + dr, node[1] + dc)) or (node[0] + dr, node[1] + dc) == goal]\n\nh = {goal: 0.0}\nback = {goal: None}\nqueue = []\nheapq.heappush(queue, (0.0, 0.0, goal))\n\ndef relax_all():\n    while queue:\n        k_old, _, node = heapq.heappop(queue)\n        dist = h.get(node, 1e9)\n        if k_old < dist:\n            for nxt in neigh(node):\n                cand = h.get(nxt, 1e9) + 1\n                if h.get(nxt, 1e9) <= k_old and dist > cand:\n                    h[node] = cand\n                    back[node] = nxt\n                    dist = cand\n        if k_old == h.get(node, 1e9):\n            for nxt in neigh(node):\n                if nxt not in h or back.get(nxt) == node and h[nxt] != dist + 1 or back.get(nxt) != node and h.get(nxt, 1e9) > dist + 1:\n                    if nxt != goal:\n                        back[nxt] = node\n                        h[nxt] = dist + 1\n                        heapq.heappush(queue, (h[nxt], h[nxt], nxt))\n        else:\n            for nxt in neigh(node):\n                if back.get(nxt) == node and h.get(nxt, 1e9) != dist + 1:\n                    heapq.heappush(queue, (h.get(nxt, dist), dist, node))\n                elif back.get(nxt) != node and dist > h.get(nxt, 1e9) + 1:\n                    back[node] = nxt\n                    h[node] = h[nxt] + 1\n                    heapq.heappush(queue, (h[node], h[node], node))\n\nrelax_all()\npath = [start]\nseen = set()\nnode = start\nwhile node != goal and node not in seen and node in back:\n    seen.add(node)\n    node = min(neigh(node), key=lambda v: h.get(v, 1e9))\n    path.append(node)\nblock = path[min(3, len(path) - 2)]\ngrid[block[0]][block[1]] = 1\nif block in h:\n    old = h[block]\n    h[block] = 1e9\n    back[block] = None\n    heapq.heappush(queue, (old, h[block], block))\n    for nxt in [(block[0] + dr, block[1] + dc) for dr, dc in moves]:\n        if nxt in h and back.get(nxt) == block:\n            heapq.heappush(queue, (h[nxt], 1e9, nxt))\nrelax_all()\nprint(\"best\", int(h.get(start, 99)))\n"
    }
  ],
  "related": [
    "d-star-lite",
    "a-star",
    "ida-star"
  ],
  "sources": [
    "Stentz, A. Optimal and efficient path planning for partially-known environments. IEEE International Conference on Robotics and Automation, 1994."
  ]
},
{
  "id": "bbo",
  "name": "生物地理学优化",
  "nameEn": "Biogeography-Based Optimization",
  "summary": "把解看成栖息地。适应度高的迁出率高、迁入率低，差的栖息地按维从好栖息地接收坐标。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "BBO",
    "生物地理学",
    "迁入迁出"
  ],
  "principle": [
    {
      "title": "迁入和迁出是名次的函数",
      "paragraphs": [
        "Simon 用岛屿生物地理学的曲线：栖息地按适应度从好到差排序后，最好的迁出率最高、迁入率最低，最差的相反。两条线常取成互补，迁入率 λ = 1 - μ。差的岛更可能接受移民，好的岛更可能把物种送出去。",
        "迁移按维进行。对栖息地 i 的每一维，若随机数小于 λ_i，就按迁出率轮盘选一个来源岛，把那一维的坐标抄过来。这不是整条染色体替换，也不是差分向量。"
      ],
      "formula": {
        "tex": "\\mu_k = \\frac{k}{N-1},\\quad \\lambda_k = 1-\\mu_k",
        "caption": "k 从最好的 0 排到最差。示例用这个线性模型，没有额外的突变以外的参数。"
      }
    },
    {
      "title": "突变保持没人迁的维",
      "paragraphs": [
        "只靠迁移，某一维若所有岛都一样，就永远不变。所以每一维还有一个小概率改成搜索盒里的新数。突变概率通常远小于迁移。",
        "示例在二维球函数上迁移加少量突变。适应度越好，越不容易被改写。"
      ]
    },
    {
      "title": "和遗传算法的交叉",
      "paragraphs": [
        "交叉把两个父代合成一个新个体。BBO 是在原地修改栖息地，信息从高迁出率的岛流向高迁入率的岛，方向由适应度名次决定，不是随机配对。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "迁移方向由适应度名次决定，好坐标更容易传开。",
    "按维迁移，实现比树形交叉短。",
    "线性迁入迁出没有需要网格搜索的步长。"
  ],
  "cons": [
    "名次线性模型假设适应度差异是均匀的，差距极大时仍一视同仁。",
    "各维独立迁移，强相关变量会被拆开。"
  ],
  "pitfalls": [
    {
      "title": "迁出率也用来决定谁被改写",
      "detail": "被改写的是迁入率高的差岛。好岛应主要作为来源。"
    },
    {
      "title": "忘记突变",
      "detail": "某一维一旦全体相同，迁移再也变不出新值。"
    }
  ],
  "knobs": [
    {
      "name": "迁入迁出曲线",
      "hint": "线性最常见。也可以用余弦，让中等栖息地的迁移更平。"
    },
    {
      "name": "突变概率",
      "hint": "每一维 0.01 到 0.05。太大就盖过迁移。"
    }
  ],
  "python": [
    {
      "filename": "bbo.py",
      "caption": "二维球函数。按适应度名次设置迁入迁出率，差的栖息地按维抄好栖息地的坐标。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(30)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 16\nX = rng.uniform(lo, hi, size=(pop, dim))\nfor _ in range(50):\n    values = np.array([f(x) for x in X])\n    order = np.argsort(values)\n    rank = np.empty(pop, dtype=int)\n    rank[order] = np.arange(pop)\n    emig = (pop - 1 - rank) / max(pop - 1, 1)\n    imm= 1 - emig\n    nxt = X.copy()\n    for i in range(pop):\n        for j in range(dim):\n            if rng.random() < imm[i]:\n                src = int(rng.choice(pop, p=emig / emig.sum()))\n                nxt[i, j] = X[src, j]\n            elif rng.random() < 0.05:\n                nxt[i, j] = rng.uniform(lo, hi)\n    nxt[order[0]] = X[order[0]]\n    X = nxt\nbest = float(min(f(x) for x in X))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "differential-evolution",
    "pso"
  ],
  "sources": [
    "Simon, D. Biogeography-based optimization. IEEE Transactions on Evolutionary Computation, 2008."
  ]
},
{
  "id": "invasive-weed",
  "name": "入侵杂草优化",
  "nameEn": "Invasive Weed Optimization",
  "summary": "好的杂草结更多的种子。种子撒在父代周围，标准差随迭代从大收到小，种群超过上限就只留最好的。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "IWO",
    "入侵杂草",
    "weed"
  ],
  "principle": [
    {
      "title": "种子数和散布半径",
      "paragraphs": [
        "Mehrabian 和 Lucas 让每株杂草按适应度线性决定种子数：最好的结最多，最差的结最少，中间线性插值。种子不加在一个中心，而是以父代为均值、当前标准差为尺度的高斯扰动。",
        "标准差从 σ_max 降到 σ_min，常用指数日程，而不是线性。前期种子撒得开，后期只在父代附近发芽。种群和种子合在一起如果超过最大株数，只保留适应度最好的那些。"
      ],
      "formula": {
        "tex": "\\sigma_t=\\sigma_{\\min}+\\left(\\sigma_{\\max}-\\sigma_{\\min}\\right)\\frac{(T-t)^n}{T^n}",
        "caption": "n 是非线性指数。n=1 时就是线性下降。示例用 n=2。"
      }
    },
    {
      "title": "和差分进化",
      "paragraphs": [
        "差分进化的步长来自个体之差，一对一替换。杂草算法的步长是一条全局标准差日程，选择是「全部种子放进种群再截断」。好的父代因为种子多，在截断时更有机会留下后代。",
        "示例在二维球函数上，每株 1 到 4 颗种子，标准差从 1.5 收到 0.02，种群上限 20。"
      ]
    },
    {
      "title": "截断是必须的",
      "paragraphs": [
        "不截断的话，种子数每代相加，种群指数增长。算法的竞争发生在这一次截断，而不是在产生种子的时候就把差的扔掉。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "种子数把计算预算自动分给好的个体。",
    "标准差日程只有上下界和指数，含义清楚。",
    "截断精英保留，实现短。"
  ],
  "cons": [
    "全局一个标准差，各维尺度不同时不合适。",
    "指数日程和种子上下界仍要按搜索盒来设。"
  ],
  "pitfalls": [
    {
      "title": "种子直接放在父代上不加噪声",
      "detail": "标准差为 0 时种群不再探索，只是在复制精英。"
    },
    {
      "title": "截断时按产生顺序而不是适应度",
      "detail": "种子数多的好处就没了，差解会把种群占满。"
    }
  ],
  "knobs": [
    {
      "name": "种子数上下界",
      "hint": "最好与最差相差几倍即可。示例 4 和 1。"
    },
    {
      "name": "σ 的指数",
      "hint": "大于 1 时前期降得慢、后期降得快。"
    }
  ],
  "python": [
    {
      "filename": "invasive_weed.py",
      "caption": "二维球函数。好的杂草最多 4 颗种子，标准差从 1.5 按平方日程收到 0.02，种群上限 20。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(31)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = rng.uniform(lo, hi, size=(8, dim))\nbest = min(f(x) for x in pop)\niters = 25\nfor t in range(iters):\n    values = np.array([f(x) for x in pop])\n    order = np.argsort(values)\n    vmin, vmax = values[order[0]], values[order[-1]]\n    sigma = 0.02 + (1.5 - 0.02) * ((iters - t) / iters) ** 2\n    seeds = []\n    for i, x in enumerate(pop):\n        ratio = 0 if vmax == vmin else (vmax - values[i]) / (vmax - vmin)\n        nseed = int(round(1 + ratio * 3))\n        for _s in range(nseed):\n            seeds.append(np.clip(x + rng.normal(scale=sigma, size=dim), lo, hi))\n    pop = np.vstack([pop, seeds])\n    pop = pop[np.argsort([f(x) for x in pop])[:20]]\n    best = min(best, min(f(x) for x in pop))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "differential-evolution",
    "genetic-algorithm",
    "firefly"
  ],
  "sources": [
    "Mehrabian, A. R., Lucas, C. A novel numerical optimization algorithm inspired from weed colonization. Ecological Informatics, 2006."
  ]
},
{
  "id": "fruit-fly",
  "name": "果蝇优化",
  "nameEn": "Fruit Fly Optimization Algorithm",
  "summary": "果蝇先在平面上绕当前中心随机飞，再用到原点距离的倒数当气味浓度，用这个标量去评价目标函数。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "FOA",
    "果蝇",
    "fruit fly"
  ],
  "principle": [
    {
      "title": "位置和气味不是同一个数",
      "paragraphs": [
        "Pan 的原始算法是二维的。群体有一个中心 (X, Y)。每只果蝇在中心附近随机取一个平面坐标，距离原点 D = sqrt(X^2+Y^2)，气味浓度判定值 S = 1/D。目标函数吃的是 S，不是平面坐标本身。哪只果蝇的 f(S) 最好，群体中心就飞到它的平面位置。",
        "因此决策变量被压成一个正的标量。它适合「真正要优化的是一个正数」这种编码，不适合直接拿来优化一个高维向量的每个坐标。后来的多维改写把每一维都做成 S，已经不是 2012 年的原始定义。"
      ],
      "formula": {
        "tex": "S=1/\\sqrt{X^2+Y^2}",
        "caption": "X、Y 是果蝇的平面位置。函数 f 的自变量是 S。中心更新用的是平面坐标，不是 S。"
      }
    },
    {
      "title": "示例对准一个气味",
      "paragraphs": [
        "目标是让 S 接近 0.4，也就是 f(S)=(S-0.4)^2。最优距离是 2.5。群体中心从 (3, 3) 出发，每只果蝇在中心四周 1 的范围内取样。打印最好的 (S-0.4)^2。",
        "若函数的最优在 S 的定义域外面，或者最优对应的距离会让坐标溢出，这个编码本身就到不了。先看 1/D 能取到的范围，再决定用不用 FOA。"
      ]
    },
    {
      "title": "不要把它当成粒子群",
      "paragraphs": [
        "没有速度，也没有个体最优。每一步只保留一只最好的果蝇，中心整体搬过去。多样性只来自下一步在中心周围重新撒点。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "原始形式只有群体中心和散布半径，状态很少。",
    "气味浓度把平面搜索变成对一个正标量的搜索，有些一维标定问题刚好适用。",
    "实现只有距离和倒数。"
  ],
  "cons": [
    "决策变量被编码成 1/D，高维向量没有自然对应。",
    "最优若要求 S 很大，D 必须接近 0，数值不稳定。"
  ],
  "pitfalls": [
    {
      "title": "直接把每一维坐标送进 f",
      "detail": "那就不是原始 FOA。f 的输入应是气味浓度 S。"
    },
    {
      "title": "中心可以落到原点",
      "detail": "D=0 时倒数没有定义。要避开原点或给距离一个下界。"
    }
  ],
  "knobs": [
    {
      "name": "散布半径",
      "hint": "中心移动的步子。太大会飞过合适的距离环。"
    },
    {
      "name": "群体大小",
      "hint": "每步只留一只，群体大只是在中心周围多采几个点。"
    }
  ],
  "python": [
    {
      "filename": "fruit_fly.py",
      "caption": "原始二维 FOA。气味 S=1/D，目标是 S 接近 0.4。中心飞向气味最好的那只果蝇。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(32)\ncenter = np.array([3.0, 3.0])\nbest = 1e9\nfor _ in range(40):\n    flies = center + rng.uniform(-1, 1, size=(12, 2))\n    smell = 1.0 / np.maximum(np.linalg.norm(flies, axis=1), 1e-6)\n    values = (smell - 0.4) ** 2\n    i = int(np.argmin(values))\n    center = flies[i]\n    best = min(best, float(values[i]))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "pso",
    "differential-evolution",
    "abc"
  ],
  "sources": [
    "Pan, W.-T. A new fruit fly optimization algorithm: taking the financial distress model as an example. Knowledge-Based Systems, 2012."
  ]
},
{
  "id": "glowworm",
  "name": "萤光虫群优化",
  "nameEn": "Glowworm Swarm Optimization",
  "summary": "每只萤光虫带着荧光素。它只看决策空间邻域里比自己亮的同伴，并按亮度选择一只走过去。邻域半径会随邻居多少伸缩。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "GSO",
    "萤光虫",
    "glowworm"
  ],
  "principle": [
    {
      "title": "和萤火虫算法不是同一个",
      "paragraphs": [
        "Yang 的萤火虫算法用距离衰减的吸引力，所有更亮的个体都会拉它，通常往一个全局亮点收。Krishnanand 和 Ghose 的萤光虫群优化要同时找到多个亮点：荧光素由所在位置的适应度更新，移动时只考虑半径 r 内比自己亮的邻居，按荧光素轮盘选一只。",
        "半径本身会变。邻居太多就缩小，太少就放大，从而每个峰附近留下一圈局部的虫，而不是整群飞向最亮的那一个。示例最大化三个高斯峰的混合，打印找到的最高适应度。"
      ],
      "formula": {
        "tex": "\\ell_i \\leftarrow (1-\\rho)\\ell_i + \\gamma J(x_i)",
        "caption": "J 是要最大化的适应度。ρ 是挥发，γ 把适应度转成荧光素。"
      }
    },
    {
      "title": "决策空间的距离",
      "paragraphs": [
        "邻居用的是 x 之间的欧氏距离，不是目标值之差。两个峰若在决策空间里离得远，半径又不大，虫就不会互相拉走。半径初始值要能覆盖局部，又不要一下盖住所有峰。",
        "示例把最大化印成负数再取最小，所以打印值越负，找到的峰越高。三个峰的高度都是 1。"
      ]
    },
    {
      "title": "移动步长",
      "paragraphs": [
        "选定邻居之后，沿那只虫的方向走固定步长。步长大于峰的宽度时，虫会跨过峰顶。多峰问题里步长应小于峰与峰的间隔。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "可以同时停在多个峰上，而不是只报一个全局最好。",
    "邻域半径自适应，不用事先知道峰有多远。",
    "和萤火虫算法的吸引力公式不同，不能互相替换。"
  ],
  "cons": [
    "每个个体要和其他个体算距离，种群大时是二次的。",
    "步长和初始半径仍要按决策空间的尺度设。"
  ],
  "pitfalls": [
    {
      "title": "用目标差当距离",
      "detail": "峰的高度不能代替决策空间里的远近，邻域会连错人。"
    },
    {
      "title": "只保留全局最亮的一只",
      "detail": "多峰能力被丢掉了。应看有多少虫稳定在不同的峰附近。"
    }
  ],
  "knobs": [
    {
      "name": "初始半径",
      "hint": "大约是相邻峰距离的一小部分。"
    },
    {
      "name": "步长",
      "hint": "小于峰宽。示例在 [-3, 3] 上用 0.15。"
    }
  ],
  "python": [
    {
      "filename": "glowworm.py",
      "caption": "最大化三个高斯峰。荧光素越高越亮，只朝半径内更亮的邻居移动。打印找到的最高适应度的相反数。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(33)\npeaks = np.array([[-1.5, 0.0], [1.4, 0.6], [0.2, -1.6]])\n\ndef fitness(x):\n    return float(np.max(np.exp(-np.sum((x - peaks) ** 2, axis=1) / 0.15)))\n\nn = 16\nX = rng.uniform(-3, 3, size=(n, 2))\nluc = np.full(n, 0.2)\nradius = np.full(n, 1.2)\nbest_fit = max(fitness(x) for x in X)\nfor _ in range(25):\n    luc = 0.6 * luc + 0.4 * np.array([fitness(x) for x in X])\n    for i in range(n):\n        dist = np.linalg.norm(X - X[i], axis=1)\n        nbrs = [j for j in range(n) if j != i and dist[j] < radius[i] and luc[j] > luc[i]]\n        if nbrs:\n            weights = np.array([luc[j] - luc[i] for j in nbrs])\n            weights = weights / weights.sum()\n            j = int(rng.choice(nbrs, p=weights))\n            direction = X[j] - X[i]\n            norm = np.linalg.norm(direction)\n            if norm > 1e-9:\n                X[i] = X[i] + 0.15 * direction / norm\n        radius[i] = np.clip(radius[i] + 0.08 * (3 - len(nbrs)), 0.3, 2.5)\n    best_fit = max(best_fit, max(fitness(x) for x in X))\nprint(\"best\", round(-best_fit, 6))\n"
    }
  ],
  "related": [
    "firefly",
    "pso",
    "clonal-selection"
  ],
  "sources": [
    "Krishnanand, K. N., Ghose, D. Detection of multiple source locations using a glowworm metaphor with applications to collective robotics. IEEE Swarm Intelligence Symposium, 2005."
  ]
},
{
  "id": "migrating-birds",
  "name": "候鸟迁徙优化",
  "nameEn": "Migrating Birds Optimization",
  "summary": "解排成 V 字形。领头的先试一批邻居，自己留下最好的，没采用的好邻居再传给后面的鸟。",
  "family": "群体智能",
  "tasks": [
    "combinatorial",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "MBO",
    "候鸟优化",
    "migrating birds"
  ],
  "principle": [
    {
      "title": "邻居是共享的",
      "paragraphs": [
        "Duman 等人针对二次分配和调度这类组合问题。鸟是一个个完整解，排成 V 字，有一只在前。领头鸟产生若干邻居，比如交换两个位置。它自己换成其中最好的那个，其余邻居按目标值排序，分给紧跟的左右两只，每只再自己产生几个邻居，和收到的那些一起挑。",
        "后面的鸟因此不用从自己的解重新发现领头已经试过的好移动。信息沿 V 字向后传，而不是像粒子群那样所有个体都看同一个全局最好。"
      ],
      "formula": {
        "tex": "\\text{左 follower 的候选}=\\text{自己的邻居}\\cup\\text{领袖未采用的最好邻居}",
        "caption": "每一侧分到的共享邻居个数是参数。示例每只鸟看 3 个交换邻居，向后传 1 个。"
      }
    },
    {
      "title": "领袖会换",
      "paragraphs": [
        "飞一段之后，把领头换到队尾，原来的第二只变成领头。这样每只解都有机会先探索，再把邻居传下去。一直用同一只领头，后面的鸟只会围绕它的邻域打转。",
        "示例在 10 城旅行商上用交换两个城市当邻居。打印最短回路。"
      ]
    },
    {
      "title": "和禁忌搜索",
      "paragraphs": [
        "禁忌搜索是一条轨迹加一张禁忌表。候鸟算法是一小群解，用「没用完的邻居」传递信息。它没有禁忌期。邻居生成器可以换成插入或 2-opt，问题结构放在邻居里，不在队形里。"
      ]
    }
  ],
  "pros": [
    "好的邻居不会用过就扔，后面的解还能接着用。",
    "队形小，适合评价较贵的调度和分配。",
    "邻居生成和队形分开，便于换成问题专用的移动。"
  ],
  "cons": [
    "共享邻居若都很差，后面的鸟也被带着走。",
    "参数是邻居个数和共享个数，没有自适应。"
  ],
  "pitfalls": [
    {
      "title": "把领袖的解直接复制给跟随者",
      "detail": "共享的是没被采用的邻居，不是把所有鸟换成同一个解。"
    },
    {
      "title": "领袖永不轮换",
      "detail": "只有前排在探索，后排永远在消化同一批移动。"
    }
  ],
  "knobs": [
    {
      "name": "每只鸟的邻居数",
      "hint": "3 到 5 是调度问题上的常见起点。"
    },
    {
      "name": "向后共享几个",
      "hint": "通常少于邻居数，把最好的未用邻居传下去。"
    }
  ],
  "python": [
    {
      "filename": "migrating_birds.py",
      "caption": "10 城旅行商。领头鸟试 3 个交换，自己取最好的，把余下的好交换分给后面的鸟。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef swap_neighbors(tour, k=3):\n    out = []\n    for _ in range(k):\n        a, b = (int(v) for v in rng.choice(n, size=2, replace=False))\n        cand = tour[:]\n        cand[a], cand[b] = cand[b], cand[a]\n        out.append(cand)\n    return out\n\nbirds = [list(rng.permutation(n)) for _ in range(5)]\nbest = min(tour_len(t) for t in birds)\nfor _ in range(20):\n    shared = []\n    for i, tour in enumerate(birds):\n        pool = swap_neighbors(tour) + shared\n        pool.sort(key=tour_len)\n        birds[i] = pool[0]\n        shared = pool[1:2]\n        best = min(best, tour_len(birds[i]))\n    birds = birds[1:] + birds[:1]\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "tabu-search",
    "grasp",
    "pso"
  ],
  "sources": [
    "Duman, E., Uysal, M., Alkaya, A. F. Migrating birds optimization: a new metaheuristic approach and its performance on quadratic assignment problem. Information Sciences, 2012."
  ]
},
{
  "id": "intelligent-water-drops",
  "name": "智能水滴",
  "nameEn": "Intelligent Water Drops",
  "summary": "边上堆着土。水滴速度越快、带走的土越多，下一条边按土少来选。土少的边会吸引后来的水滴。",
  "family": "群体智能",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "IWD",
    "智能水滴",
    "Shah-Hosseini"
  ],
  "principle": [
    {
      "title": "土和速度",
      "paragraphs": [
        "Shah-Hosseini 把路径上的难度看成泥土。边 (i, j) 上的土越多，水滴越不想走。选择概率正比于 1/(ε + soil)。水滴自己有速度，经过一条边时，带走的土量随速度增加、随原来的土量增加，常用一个有上界的分数。",
        "土从边上减掉，加到水滴携带的土里，下一轮再根据水滴的总时间把土沉积回它走过的边，时间短的路径沉积方式要让这些边更干净。示例采用简化而方向正确的规则：选土少的边，走过之后减少该边的土，最短的一条路径再额外减一次。"
      ],
      "formula": {
        "tex": "P(j\\mid i)\\propto \\frac{1}{\\varepsilon+\\mathrm{soil}_{ij}}",
        "caption": "ε 防止土为 0 时除零。土越少，概率越大，和蚁群「信息素越多越好」方向相反。"
      }
    },
    {
      "title": "和蚁群",
      "paragraphs": [
        "蚁群往走过的边上加信息素，好路径越来越香。水滴从边上挖土，好路径越来越干净。两者都是在边上积累经验，符号相反。水滴还多一个速度，用来决定这一次能挖多少土。",
        "示例在 10 城旅行商上跑少量水滴。打印最短回路。土初始化为同一个正数。"
      ]
    },
    {
      "title": "速度要有下界",
      "paragraphs": [
        "速度若变成 0 或负，挖土公式会失去意义。边长除以速度是通过时间，速度也应保持为正。示例把速度限制在一个正区间里。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "边上的记忆是「难度」而不是「吸引」，和蚁群对照时很好讲。",
    "速度把路径的几何长度和挖掘量连在一起。",
    "概率式构造，可以直接用在序列问题上。"
  ],
  "cons": [
    "土的更新公式参数多，尺度敏感。",
    "和蚁群解决的是同一类构造问题，不一定更短。"
  ],
  "pitfalls": [
    {
      "title": "土越少概率越小",
      "detail": "方向写反就变成惩罚好边。概率应随土的减少而增加。"
    },
    {
      "title": "土壤可以变成很大的负数",
      "detail": "后续概率会失真。挖土量要有上界，剩余土也要有下界。"
    }
  ],
  "knobs": [
    {
      "name": "初始土量",
      "hint": "所有边相同。太大则前期几乎均匀随机。"
    },
    {
      "name": "挖土系数",
      "hint": "决定一条好路径要走多少次才会明显干净。"
    }
  ],
  "python": [
    {
      "filename": "intelligent_water_drops.py",
      "caption": "10 城旅行商。水滴优先走土少的边，走过就减少该边的土，最短路径再减一次。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\nsoil = np.ones((n, n))\nnp.fill_diagonal(soil, np.inf)\nbest = 1e9\nfor _ in range(25):\n    tours = []\n    for start in range(n):\n        tour = [start]\n        left = set(range(n))\n        left.remove(start)\n        velocity = 1.0\n        while left:\n            i = tour[-1]\n            weights = np.array([1.0 / (0.01 + soil[i, j]) for j in left])\n            weights = weights / weights.sum()\n            j = int(rng.choice(list(left), p=weights))\n            delta = 0.1 / max(velocity, 0.1)\n            soil[i, j] = max(0.01, soil[i, j] - delta)\n            soil[j, i] = soil[i, j]\n            velocity = min(5.0, velocity + 0.05 / (1 + D[i, j]))\n            tour.append(j)\n            left.remove(j)\n        tours.append(tour)\n        best = min(best, tour_len(tour))\n    winner = min(tours, key=tour_len)\n    for a, b in zip(winner, winner[1:] + winner[:1]):\n        soil[a, b] = max(0.01, soil[a, b] - 0.2)\n        soil[b, a] = soil[a, b]\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "aco",
    "grasp",
    "nearest-neighbor"
  ],
  "sources": [
    "Shah-Hosseini, H. Problem solving by intelligent water drops. IEEE Congress on Evolutionary Computation, 2007."
  ]
},
{
  "id": "backtracking-search",
  "name": "回溯搜索算法",
  "nameEn": "Backtracking Search Optimization Algorithm",
  "summary": "用上一代的种群当搜索方向。历史种群随机打乱后，和当前个体做差，再按一个二进制模板决定哪些维真的走这一步。",
  "family": "进化计算",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "BSA",
    "回溯搜索",
    "Civicioglu"
  ],
  "principle": [
    {
      "title": "历史种群",
      "paragraphs": [
        "Civicioglu 保留上一代开始时的种群当历史。每一代以一定概率用当前种群替换历史，否则历史保持不动。然后把历史的个体顺序随机打乱，搜索方向就是「打乱后的历史减去当前个体」。",
        "变异是 current + F · (historical - current)，F 常取 3 乘一个标准正态随机数，整代共用一个 F。交叉再生成一个二进制模板，只有模板为 1 的维才采用变异值，其余维留在当前个体上。模板至少有一维为 1。"
      ],
      "formula": {
        "tex": "v = x + F(x_{\\mathrm{old}}-x)",
        "caption": "x_old 是打乱后的历史种群里同一行。F 每代重抽一次。"
      }
    },
    {
      "title": "和差分进化",
      "paragraphs": [
        "差分进化的差来自当代三个随机个体。BSA 的差来自记忆中的上一代，而且 F 是标量、全种群共用。方向因此带有「刚才种群长什么样」的信息，不是当前的随机配对。",
        "边界处理用截断。子代更好才替换父代，一对一选择。示例在二维球函数上演示这个历史方向。"
      ]
    },
    {
      "title": "唯一显式的交叉参数",
      "paragraphs": [
        "论文强调算法几乎没有控制参数，交叉概率由一个随机的 map 决定，不需要用户给 CR。真正还会影响行为的是历史种群多久被当前种群覆盖。覆盖太勤，历史和当前几乎一样，步长变短。"
      ]
    }
  ],
  "pros": [
    "搜索方向来自历史种群，不是手写的步长。",
    "一对一替换，差的子代不会进种群。",
    "不用设置交叉率。"
  ],
  "cons": [
    "F 的 3·N(0,1) 偶尔非常大，必须裁剪边界。",
    "历史若长期不更新，方向会过时。"
  ],
  "pitfalls": [
    {
      "title": "历史种群忘记打乱",
      "detail": "每个个体都对着自己的上一代位置做差，步子很快变成零。"
    },
    {
      "title": "F 每一维独立再乘",
      "detail": "原文是一个标量 F 乘整个方向。逐维随机会变成另一种变异。"
    }
  ],
  "knobs": [
    {
      "name": "历史替换概率",
      "hint": "示例每代以 0.5 的概率用当前种群覆盖历史。"
    },
    {
      "name": "边界",
      "hint": "变异很容易出界，出界的坐标要截回搜索盒。"
    }
  ],
  "python": [
    {
      "filename": "backtracking_search.py",
      "caption": "二维球函数。历史种群打乱后提供方向，二进制模板决定哪些维接受这一步。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(34)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 12\nX = rng.uniform(lo, hi, size=(pop, dim))\nold = X.copy()\nbest = min(f(x) for x in X)\nfor _ in range(30):\n    if rng.random() < 0.5:\n        old = X.copy()\n    hist = old[rng.permutation(pop)]\n    scale = 3 * float(rng.normal())\n    mutant = X + scale * (hist - X)\n    kids = X.copy()\n    for i in range(pop):\n        mask = rng.random(dim) < rng.random()\n        if not np.any(mask):\n            mask[int(rng.integers(0, dim))] = True\n        kids[i] = np.where(mask, mutant[i], X[i])\n    kids = np.clip(kids, lo, hi)\n    for i in range(pop):\n        if f(kids[i]) <= f(X[i]):\n            X[i] = kids[i]\n    best = min(best, min(f(x) for x in X))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "differential-evolution",
    "shade",
    "genetic-algorithm"
  ],
  "sources": [
    "Civicioglu, P. Backtracking search optimization algorithm for numerical optimization problems. Applied Mathematics and Computation, 2013."
  ]
},
{
  "id": "stochastic-diffusion",
  "name": "随机扩散搜索",
  "nameEn": "Stochastic Diffusion Search",
  "summary": "每个主体持有一个假设，只做一次部分测试。测中的成为活跃主体，测不中的去复制一个活跃主体的假设。",
  "family": "其他元启发式",
  "tasks": [
    "combinatorial"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "SDS",
    "随机扩散",
    "Bishop"
  ],
  "principle": [
    {
      "title": "部分测试",
      "paragraphs": [
        "Bishop 的随机扩散搜索不评价整个假设。在字符串匹配里，假设是对齐位置。测试时随机抽模式串的一个字符，看文本在这个对齐下该位置是否相同。相同则主体活跃，否则不活跃。一次测试很便宜，但是有噪声：对的对齐偶尔会抽到，错的对齐偶尔也会碰巧对一个字符。",
        "扩散阶段，不活跃的主体随机找一个主体，若对方活跃，就抄下对方的假设；若对方也不活跃，就自己随机换一个新假设。活跃主体保持不变。于是正确假设会因为更容易测中而被复制。"
      ],
      "formula": {
        "tex": "\\text{活跃}\\iff \\text{pattern}[k]=\\text{text}[h+k]",
        "caption": "k 是这一次随机抽到的模式串下标，h 是该主体的对齐假设。"
      }
    },
    {
      "title": "簇的形成",
      "paragraphs": [
        "经过若干轮，大部分主体会聚集在同一个假设上。这是一个没有适应度函数、没有交叉的群体过程，信息只通过「抄活跃主体」传播。示例在一段文本里找一个单词，多数假设等于真实起点时停下。",
        "假设空间若没有这种可以部分检验的结构，SDS 不好直接套。连续优化要先定义微测试，例如随机抽一维看是否更接近某个原型，否则就不要称它为 SDS。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "文本里嵌着单词 heuristic，真实起点是 2。40 个主体，每轮做一次字符测试再扩散。打印多数假设和真实起点的差，0 表示找到了。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "每次只做部分评价，单次测试便宜。",
    "正确假设会形成稳定的簇，便于检测收敛。",
    "没有步长和交叉率。"
  ],
  "cons": [
    "必须能把评价拆成有噪声但无偏的微测试。",
    "错的假设若局部很像，簇会暂时站在错误对齐上。"
  ],
  "pitfalls": [
    {
      "title": "每轮都做完整匹配",
      "detail": "那就不是部分测试，扩散的统计性质也变了。"
    },
    {
      "title": "不活跃时只抄别人、没有随机重启",
      "detail": "一旦全体不活跃，假设不再更新。对方也不活跃时要换一个新假设。"
    }
  ],
  "knobs": [
    {
      "name": "主体数量",
      "hint": "越多，多数票越稳，但每轮测试次数线性增加。"
    },
    {
      "name": "模式长度",
      "hint": "越长，错对齐一次测中的概率越低，簇越干净。"
    }
  ],
  "python": [
    {
      "filename": "stochastic_diffusion.py",
      "caption": "在文本中找单词 heuristic。主体只随机核对一个字符，不活跃的去复制活跃主体的对齐。",
      "requires": "Python 标准库",
      "code": "import random\nrandom.seed(3)\ntext = \"xxheuristicxx\"\npattern = \"heuristic\"\nn = len(text) - len(pattern) + 1\nagents = [random.randrange(n) for _ in range(40)]\nfor _ in range(30):\n    active = []\n    for h in agents:\n        k = random.randrange(len(pattern))\n        active.append(text[h + k] == pattern[k])\n    nxt = []\n    for i, h in enumerate(agents):\n        if active[i]:\n            nxt.append(h)\n            continue\n        other = random.randrange(len(agents))\n        if active[other]:\n            nxt.append(agents[other])\n        else:\n            nxt.append(random.randrange(n))\n    agents = nxt\nmode = max(set(agents), key=agents.count)\nprint(\"best\", abs(mode - 2))\n"
    }
  ],
  "related": [
    "aco",
    "genetic-algorithm",
    "harmony"
  ],
  "sources": [
    "Bishop, J. Stochastic searching networks. First IEE International Conference on Artificial Neural Networks, 1989."
  ]
},
{
  "id": "charged-system",
  "name": "带电系统搜索",
  "nameEn": "Charged System Search",
  "summary": "粒子带电。好的粒子吸引别人，差的粒子排斥别人，力按库仑定律随距离衰减，再用牛顿定律更新速度和位置。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "CSS",
    "带电系统",
    "Kaveh"
  ],
  "principle": [
    {
      "title": "电荷来自适应度",
      "paragraphs": [
        "Kaveh 和 Talatahari 把每个解当成一个带电粒子。电荷按适应度归一化，最好的电荷最大。粒子 i 受到的力是所有其他粒子的库仑力之和：对方更好则吸引，更差则排斥，大小正比于两电荷之积、反比于距离平方。",
        "加速度是力除以质量，质量可取为电荷。速度保留一部分旧速度，再加上加速度。位置加上速度。好粒子周围会形成吸引，差粒子把别人推开。"
      ],
      "formula": {
        "tex": "F_i=\\sum_{j\\neq i} q_i q_j \\frac{r_{ij}}{\\|r_{ij}\\|^3}\\cdot s_{ij}",
        "caption": "s 在 j 更好时为 +1（吸引），否则为 -1。距离很小时要加一个下界，避免力无穷大。"
      }
    },
    {
      "title": "和引力搜索",
      "paragraphs": [
        "引力搜索里质量只吸引、不排斥，而且通常只让最好的若干个施力。带电系统搜索里差解会主动排斥，力的符号由谁更好决定。两者都是「适应度变成物理量再求合力」，但力的符号规则不同。",
        "示例在二维球函数上更新。电荷用最好与最差之间的线性归一化。"
      ]
    },
    {
      "title": "距离下界",
      "paragraphs": [
        "两个粒子重合时库仑力没有定义。实现里给距离加一个小正数，或在距离小于阈值时跳过该对。否则一次重合就会把坐标打成无穷。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "吸引和排斥同时存在，不完全朝一个最好点塌缩。",
    "力和距离的关系有明确公式。",
    "和引力搜索对照时，差别就在力的符号。"
  ],
  "cons": [
    "每代要算所有粒子对，是二次的。",
    "电荷归一化依赖当前最好和最差，尺度会跳。"
  ],
  "pitfalls": [
    {
      "title": "所有力都设成吸引",
      "detail": "那就更接近引力搜索，差解不再把种群推开。"
    },
    {
      "title": "不处理零距离",
      "detail": "库仑力会溢出，之后的比较全部失效。"
    }
  ],
  "knobs": [
    {
      "name": "速度保留系数",
      "hint": "旧速度留下多少。太大则会冲出搜索盒。"
    },
    {
      "name": "力的系数",
      "hint": "把库仑力缩放到和搜索盒同一量级，否则一步就贴边。"
    }
  ],
  "python": [
    {
      "filename": "charged_system.py",
      "caption": "二维球函数。电荷按适应度归一化，更好的粒子吸引、更差的排斥，再更新速度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(35)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 12\nX = rng.uniform(lo, hi, size=(n, dim))\nV = np.zeros_like(X)\nbest = min(f(x) for x in X)\nfor _ in range(30):\n    values = np.array([f(x) for x in X])\n    span = max(float(values.max() - values.min()), 1e-9)\n    charge = (values.max() - values) / span\n    force = np.zeros_like(X)\n    for i in range(n):\n        for j in range(n):\n            if i == j:\n                continue\n            diff = X[j] - X[i]\n            dist = max(float(np.linalg.norm(diff)), 1e-3)\n            sign = 1.0 if values[j] < values[i] else -1.0\n            force[i] += sign * charge[i] * charge[j] * diff / dist ** 3\n    V = 0.4 * V + 0.15 * force\n    X = np.clip(X + V, lo, hi)\n    best = min(best, min(f(x) for x in X))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gravitational",
    "electromagnetism",
    "pso"
  ],
  "sources": [
    "Kaveh, A., Talatahari, S. A novel heuristic optimization method: charged system search. Acta Mechanica, 2010."
  ]
},
{
  "id": "colliding-bodies",
  "name": "碰撞体优化",
  "nameEn": "Colliding Bodies Optimization",
  "summary": "把解按质量分成静止的一半和运动的一半。运动体撞上静止体，速度按一维碰撞的动量守恒来改，再更新位置。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "CBO",
    "碰撞体",
    "Kaveh Mahdavi"
  ],
  "principle": [
    {
      "title": "质量是适应度",
      "paragraphs": [
        "Kaveh 和 Mahdavi 把每个解当成一个物体，质量随适应度变大，最好的最重。按质量排序后，前一半视为静止，后一半视为运动。第 i 个运动体沿着它与对应静止体的连线撞过去。",
        "碰撞后的速度用恢复系数 ε 写一维公式。ε 从 1 线性降到 0：一开始接近弹性碰撞，速度变化大；后期接近完全非弹性，物体贴在一起，步子变小。位置在碰撞后沿新速度走一步。"
      ],
      "formula": {
        "tex": "v_1'=\\frac{(m_1-\\varepsilon m_2)}{m_1+m_2}v_1,\\quad v_2'=\\frac{(1+\\varepsilon)m_1}{m_1+m_2}v_1",
        "caption": "下标 1 是运动体，2 是静止体。v1 取两者位置差。ε 随迭代从 1 降到 0。"
      }
    },
    {
      "title": "配对是排序后的一一对应",
      "paragraphs": [
        "最重的静止体配最重的运动体，而不是随机碰撞。这样好的区域更可能被质量大的物体撞到。随机配对会把这个偏置拿掉，不再是原文的 CBO。",
        "示例在二维球函数上碰撞。质量用适应度的倒数归一化，因为球函数越小越好。"
      ]
    },
    {
      "title": "和带电系统搜索",
      "paragraphs": [
        "带电系统搜索每步对所有粒子对求力。碰撞体优化每步只做一半对一半的碰撞，计算是线性的。它没有库仑力随距离平方衰减，速度只来自这一次碰撞。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "每代只做 n/2 次碰撞，比全对全的力便宜。",
    "恢复系数从 1 到 0，自带从探索到开发的日程。",
    "公式就是动量守恒，没有额外的学习因子。"
  ],
  "cons": [
    "配对完全由排序决定，多样性只来自 ε 还没降到 0。",
    "一维碰撞公式用在高维时，方向要另取成位置差，这一步是建模选择。"
  ],
  "pitfalls": [
    {
      "title": "静止体也带着旧速度",
      "detail": "碰撞前静止体速度应为 0，否则公式的前提不成立。"
    },
    {
      "title": "ε 不下降",
      "detail": "一直弹性碰撞，后期仍在大幅弹开，不会停在最好物体附近。"
    }
  ],
  "knobs": [
    {
      "name": "恢复系数日程",
      "hint": "线性从 1 到 0 是原文的做法。"
    },
    {
      "name": "质量定义",
      "hint": "最小化问题时质量应随函数值变小而变大。"
    }
  ],
  "python": [
    {
      "filename": "colliding_bodies.py",
      "caption": "二维球函数。质量较大的一半静止，另一半撞上来，速度按一维碰撞公式更新。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(36)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 12\nX = rng.uniform(lo, hi, size=(n, dim))\nbest = min(f(x) for x in X)\niters = 30\nfor t in range(iters):\n    values = np.array([f(x) for x in X])\n    order = np.argsort(values)\n    X = X[order]\n    values = values[order]\n    mass = 1.0 / (values - values.min() + 1.0)\n    mass = mass / mass.sum()\n    eps = 1 - t / iters\n    half = n // 2\n    stationary, moving = X[:half], X[half:]\n    sm, mm = mass[:half], mass[half:]\n    new_s = stationary.copy()\n    new_m = moving.copy()\n    for i in range(half):\n        diff = stationary[i] - moving[i]\n        v1 = diff\n        v1p = ((mm[i] - eps * sm[i]) / (mm[i] + sm[i])) * v1\n        v2p = ((1 + eps) * mm[i] / (mm[i] + sm[i])) * v1\n\n        def shorten(v):\n            nrm = float(np.linalg.norm(v))\n            return v if nrm <= 0.6 else v / nrm * 0.6\n\n        cand_m = np.clip(moving[i] + shorten(v1p), lo, hi)\n        cand_s = np.clip(stationary[i] + shorten(v2p), lo, hi)\n        new_m[i] = cand_m if f(cand_m) <= f(moving[i]) else moving[i]\n        new_s[i] = cand_s if f(cand_s) <= f(stationary[i]) else stationary[i]\n    X = np.vstack([new_s, new_m])\n    best = min(best, min(f(x) for x in X))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "charged-system",
    "gravitational",
    "simulated-annealing"
  ],
  "sources": [
    "Kaveh, A., Mahdavi, V. R. Colliding bodies optimization: A novel meta-heuristic method. Computers & Structures, 2014."
  ]
},
{
  "id": "water-wave",
  "name": "水波优化",
  "nameEn": "Water Wave Optimization",
  "summary": "每个解是一道波。传播时按波长随机挪动，波长随适应度变短；长期不改进就折射，刷新全局最好时再破碎一次。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "WWO",
    "水波优化",
    "Zheng"
  ],
  "principle": [
    {
      "title": "三种水波操作",
      "paragraphs": [
        "Zheng 把传播写成：每一维加上 [-1, 1] 上的随机数乘以波长再乘以搜索宽度。适应度好的波波长短，只在附近动；差的波波长长，动得远。波长按指数更新，好波的波长乘上一个小于 1 的因子。",
        "若一道波连续多次传播都没有变得更好，就做折射：新位置取它和当前最好波的中点再加上一个小的高斯噪声，波长也按两者适应度之比重置。若传播产生了新的全局最好，就做破碎：随机挑一维，在最好位置附近再采几个点，留下最好的。"
      ],
      "formula": {
        "tex": "x'_j = x_j + \\mathrm{rand}(-1,1)\\cdot\\lambda\\cdot L_j",
        "caption": "λ 是该波的波长，L_j 是第 j 维的搜索宽度。传播后要裁回边界。"
      }
    },
    {
      "title": "和谁不同",
      "paragraphs": [
        "水循环算法是雨滴汇成溪流再汇成海，角色按适应度分层。水波优化没有海和溪流，每道波都做传播，波长是连续的，折射和破碎是两个额外算子。不要把两者当成同一个「水」算法。",
        "示例在二维球函数上，波长初始为 0.5。打印最好的函数值。"
      ]
    },
    {
      "title": "破碎只奖给新的最好",
      "paragraphs": [
        "每次传播都破碎，就变成在最好点附近的密集随机搜索，波长机制被盖住。破碎应只在刷新全局最好时发生。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "波长把步长和适应度绑在一起，不用另设惯性。",
    "折射给停滞的波一条回到最好解附近的路。",
    "破碎只在出现新最优时加强局部搜索。"
  ],
  "cons": [
    "波长的衰减系数要让好波和差波拉开，否则所有波步长差不多。",
    "折射的高斯尺度仍然是参数。"
  ],
  "pitfalls": [
    {
      "title": "波长不随适应度更新",
      "detail": "所有波用同一个步长，传播就只是均匀扰动。"
    },
    {
      "title": "停滞计数不重置",
      "detail": "波一旦改进，应该把「连续失败次数」清零，否则好波也会被折射带走。"
    }
  ],
  "knobs": [
    {
      "name": "波长衰减",
      "hint": "好波乘 0.8 到 0.95。太小则好波立刻不动。"
    },
    {
      "name": "折射阈值",
      "hint": "连续失败几次才折射。示例用 6。"
    }
  ],
  "python": [
    {
      "filename": "water_wave.py",
      "caption": "二维球函数。波按波长传播，停滞则向最好波折射，刷新全局最好时破碎一维。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(37)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 10\nX = rng.uniform(lo, hi, size=(n, dim))\nwave = np.full(n, 0.5)\nstall = np.zeros(n, dtype=int)\nvalues = np.array([f(x) for x in X])\nbest_i = int(np.argmin(values))\nbest = float(values[best_i])\ng = X[best_i].copy()\nfor _ in range(30):\n    for i in range(n):\n        trial = np.clip(X[i] + rng.uniform(-1, 1, size=dim) * wave[i] * (hi - lo), lo, hi)\n        val = f(trial)\n        if val < values[i]:\n            X[i], values[i] = trial, val\n            wave[i] *= 0.9\n            stall[i] = 0\n            if val < best:\n                g, best = trial.copy(), val\n                j = int(rng.integers(0, dim))\n                for _b in range(4):\n                    broken = g.copy()\n                    broken[j] = np.clip(g[j] + rng.normal(scale=0.1), lo, hi)\n                    bv = f(broken)\n                    if bv < best:\n                        g, best = broken, bv\n                        X[i], values[i] = broken, bv\n        else:\n            stall[i] += 1\n            if stall[i] >= 6:\n                X[i] = np.clip(0.5 * (X[i] + g) + rng.normal(scale=0.1, size=dim), lo, hi)\n                values[i] = f(X[i])\n                wave[i] = 0.5\n                stall[i] = 0\n                best = min(best, float(values[i]))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "water-cycle",
    "sine-cosine",
    "differential-evolution"
  ],
  "sources": [
    "Zheng, Y.-J. Water wave optimization: A new nature-inspired metaheuristic. Computers & Operations Research, 2015."
  ]
},
{
  "id": "lightning-search",
  "name": "闪电搜索",
  "nameEn": "Lightning Search Algorithm",
  "summary": "用三种弹体模拟阶梯先导：空间弹体做指数分布的大步探索，先导弹体沿好通道前进，领先弹体在最好通道末端做细搜索。",
  "family": "物理与社会启发",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "LSA",
    "闪电搜索",
    "Shareef"
  ],
  "principle": [
    {
      "title": "指数分布而不是高斯",
      "paragraphs": [
        "Shareef 等人用闪电分叉的阶梯先导当模型。空间弹体从随机位置出发，步长来自指数分布，方向随机，用来打开新的通道。先导弹体从已经较好的位置沿通道走，步长同样随机但指向更好的弹体。领先弹体站在当前最好的通道末端，用更小的指数步长在末端抖动。",
        "指数分布的特点是大多数步很短、偶尔一步很长，和闪电先导「停一下、再突然延伸」一致。这和粒子群的速度叠加不是同一个随机源。"
      ],
      "formula": {
        "tex": "\\Delta x \\sim \\mathrm{Exp}(\\mu)",
        "caption": "μ 随迭代减小，后期先导延伸变短。示例用 scale = 1 - t/T 控制指数分布。"
      }
    },
    {
      "title": "通道会淘汰",
      "paragraphs": [
        "每一代比较弹体的能量，差的空间弹体被淘汰，其位置让给更好的方向。领先弹体若比先导更差，就不更新全局最好。示例把种群分成三类各若干个，能量就是球函数值。",
        "和烟花算法相比：烟花是好的个体炸出更多、更密的火花；闪电搜索是三种角色固定，随机源是指数分布，不是火花个数随适应度变化。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "二维球函数。空间弹体重新在盒中按指数偏移取样，先导弹体朝当前最好移动一个指数步长，领先弹体在最好解附近做更小的指数扰动。打印最好值。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "指数步长给出偶尔的长跳跃，不完全依赖高斯尾部。",
    "三种弹体把探索、沿通道前进和末端细搜分开。",
    "和烟花的爆炸个数机制不同。"
  ],
  "cons": [
    "指数分布的尺度要随迭代减小，否则后期仍在大跳。",
    "角色比例是额外参数。"
  ],
  "pitfalls": [
    {
      "title": "所有弹体都朝全局最好走指数步",
      "detail": "空间弹体的探索没了，算法变成带长尾噪声的趋优。"
    },
    {
      "title": "指数分布取成负数还不加方向",
      "detail": "步长应先取正的指数随机数，再乘独立的随机方向。"
    }
  ],
  "knobs": [
    {
      "name": "指数尺度",
      "hint": "随迭代从大到小。初始尺度约等于搜索盒宽度的一小部分。"
    },
    {
      "name": "三类弹体的个数",
      "hint": "空间弹体多则更探索。示例各用若干只。"
    }
  ],
  "python": [
    {
      "filename": "lightning_search.py",
      "caption": "二维球函数。空间弹体、先导弹体和领先弹体用不同的指数步长更新。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(38)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 15\nX = rng.uniform(lo, hi, size=(n, dim))\nvalues = np.array([f(x) for x in X])\nbest = float(values.min())\ng = X[int(np.argmin(values))].copy()\niters = 30\nfor t in range(iters):\n    scale = 1.2 * (1 - t / iters) + 0.05\n    for i in range(n):\n        kind = i % 3\n        direction = rng.normal(size=dim)\n        direction /= max(np.linalg.norm(direction), 1e-9)\n        step = float(rng.exponential(scale))\n        if kind == 0:\n            trial = np.clip(rng.uniform(lo, hi) + direction * step * 0.3, lo, hi)\n        elif kind == 1:\n            trial = np.clip(X[i] + direction * step * 0.2 + 0.3 * (g - X[i]), lo, hi)\n        else:\n            trial = np.clip(g + direction * float(rng.exponential(scale * 0.3)), lo, hi)\n        val = f(trial)\n        if val < values[i]:\n            X[i], values[i] = trial, val\n        if val < best:\n            g, best = trial.copy(), val\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "fireworks",
    "charged-system",
    "differential-evolution"
  ],
  "sources": [
    "Shareef, H., Ibrahim, A. A., Mutlag, A. H. Lightning search algorithm. Applied Soft Computing, 2015."
  ]
},
{
  "id": "dolphin-echolocation",
  "name": "海豚回声定位",
  "nameEn": "Dolphin Echolocation",
  "summary": "搜索范围逐轮缩小，同时每一维取到当前最好坐标的概率逐轮升高，用来模拟回声逐渐锁定目标。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "DE",
    "海豚回声",
    "Kaveh Farhoudi"
  ],
  "principle": [
    {
      "title": "概率曲线而不是速度",
      "paragraphs": [
        "Kaveh 和 Farhoudi 没有用速度。每一轮在当前有效半径里重新放置海豚。预先给定一条概率曲线：迭代越靠后，每一维直接采用目前最好海豚在该维上的值的概率越高。没被锁定的维则在最好值周围、半径之内随机取。",
        "半径随迭代下降。前期概率低、半径大，接近随机搜索；后期概率接近 1，各维都贴在最好解上，只留下很小的抖动。示例把这条概率从 0.1 线性升到 0.9，半径从 2 降到 0.05。"
      ],
      "formula": {
        "tex": "x_j=\\begin{cases}x^{\\star}_j & \\text{以概率 } PP \\\\ x^{\\star}_j + R(2r-1) & \\text{否则}\\end{cases}",
        "caption": "PP 随迭代升高，R 随迭代下降。r 是 [0,1] 上的随机数。"
      }
    },
    {
      "title": "和粒子群的差别",
      "paragraphs": [
        "粒子群保留每个粒子的轨迹和个体最优。海豚回声定位每轮按概率重新放置，不积累速度。它更接近「越来越强制地复制最好解的坐标」，多样性只来自还没被概率锁定的那些维。",
        "缩写 DE 和差分进化撞车。文献里提到海豚回声定位时要写全称，避免把 Civicioglu 或 Storn 的 DE 调错。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "二维球函数，12 只海豚，30 轮。打印最好的函数值。概率升高后，两维都会接近原点。对照同页公式，确认这一步改的是位置、分布还是接受规则，不要和相邻算法的更新混用。"
      ]
    }
  ],
  "pros": [
    "没有速度和个体最优，状态只有当前最好解和一轮的半径。",
    "概率曲线直接控制「复制最优坐标」的比例。",
    "和差分进化、粒子群都不是同一套更新。"
  ],
  "cons": [
    "一旦概率很高，所有海豚几乎变成最好解的复制，很难再换盆地。",
    "半径和概率两条日程都要设。"
  ],
  "pitfalls": [
    {
      "title": "概率下降而不是上升",
      "detail": "搜索会越来越随机，和回声锁定的方向相反。"
    },
    {
      "title": "和差分进化共用简称 DE 后调错参数",
      "detail": "海豚算法没有 F 和 CR。"
    }
  ],
  "knobs": [
    {
      "name": "概率曲线",
      "hint": "从 0.1 升到 0.9 是一个可用的线性日程。"
    },
    {
      "name": "半径",
      "hint": "初始半径要覆盖搜索盒的一部分，终值决定最后的抖动。"
    }
  ],
  "python": [
    {
      "filename": "dolphin_echolocation.py",
      "caption": "二维球函数。每一维以逐渐升高的概率复制当前最好坐标，否则在缩小的半径内随机取。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(39)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 12\nbest_x = rng.uniform(lo, hi, size=dim)\nbest = f(best_x)\niters = 30\nfor t in range(iters):\n    prob = 0.1 + 0.8 * t / (iters - 1)\n    radius = 2.0 * (1 - t / (iters - 1)) + 0.05\n    for _i in range(n):\n        x = best_x.copy()\n        for j in range(dim):\n            if rng.random() >= prob:\n                x[j] = np.clip(best_x[j] + radius * (2 * rng.random() - 1), lo, hi)\n        val = f(x)\n        if val < best:\n            best_x, best = x, val\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "pso",
    "differential-evolution",
    "bat"
  ],
  "sources": [
    "Kaveh, A., Farhoudi, N. A new optimization method: Dolphin echolocation. Advances in Engineering Software, 2013."
  ]
},
{
  "id": "hyper-heuristic",
  "name": "超启发式",
  "nameEn": "Hyper-heuristic",
  "summary": "不直接改解。上一层只负责挑选下一步用哪一个低层启发式，并按它们最近的改进给挑选概率。",
  "family": "其他元启发式",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "hyper-heuristic",
    "选择式超启发式",
    "Burke"
  ],
  "principle": [
    {
      "title": "搜索的是启发式，不是解",
      "paragraphs": [
        "Burke 等人把超启发式定义成「挑选或生成启发式的启发式」。选择式超启发式有一组事先写好的低层启发式，例如交换、插入、一段反转。上一层不看城市坐标怎么改，只决定下一次调用哪一个，以及调用结果要不要接受。",
        "低层启发式的得分可以是最近一次带来的改进量。改进大的，下一次更可能被抽到。这和自适应大邻域搜索的算子权重是同一类记账，但超启发式强调低层可以是任意现成启发式，领域知识放在低层，选择策略可以跨问题复用。"
      ],
      "formula": {
        "tex": "P(h_k)\\propto \\max(s_k, \\varepsilon)",
        "caption": "s_k 是低层启发式 k 的近期得分。没有改进过的也留一个小概率，避免被永久丢掉。"
      }
    },
    {
      "title": "示例是选择加只接受改进",
      "paragraphs": [
        "10 城旅行商上准备三个低层启发式：交换两个城市、把一座城市搬到别处、反转一段。每次按得分轮盘选一个，用在当前回路上，更短才接受，并把改进量加到该启发式的得分上。没有改进则得分略微衰减。",
        "它不发明新的邻域。若三个低层都不适合这个问题，上一层再怎么调概率也得不到好回路。"
      ]
    },
    {
      "title": "和自适应大邻域",
      "paragraphs": [
        "ALNS 的破坏、修复是同一个大邻域框架里的算子，接受常用模拟退火。选择式超启发式可以把完全不同类型的启发式放进同一个池子，接受准则也可以换成只接受改进或阈值。示例用只接受改进，便于看清选择层。"
      ]
    }
  ],
  "pros": [
    "领域移动和选择策略分开，换问题主要换低层。",
    "得分把预算自动分给最近有效的启发式。",
    "低层可以复用已有的 2-opt、插入和交换。"
  ],
  "cons": [
    "低层都很弱时，选择层无法弥补。",
    "得分只看最近改进，会短暂地偏爱一个碰巧有效的启发式。"
  ],
  "pitfalls": [
    {
      "title": "在选择层里写死城市怎么交换",
      "detail": "那就不是超启发式，只是又一个局部搜索。选择层只应看见启发式的编号和得分。"
    },
    {
      "title": "得分为零的启发式被完全剔除",
      "detail": "问题后期可能又需要它。保留一个最小概率。"
    }
  ],
  "knobs": [
    {
      "name": "得分衰减",
      "hint": "每步把未选中或无效的得分乘一个小于 1 的数，避免早期运气永久主导。"
    },
    {
      "name": "低层集合",
      "hint": "至少包含一种小移动和一种较大的重组。"
    }
  ],
  "python": [
    {
      "filename": "hyper_heuristic.py",
      "caption": "10 城旅行商。上一层按近期改进挑选交换、搬迁或反转，只接受更短的回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef apply_op(tour, kind):\n    cand = tour[:]\n    a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    if kind == 0:\n        cand[a], cand[b] = cand[b], cand[a]\n    elif kind == 1:\n        city = cand.pop(a)\n        cand.insert(b, city)\n    else:\n        cand[a:b + 1] = reversed(cand[a:b + 1])\n    return cand\n\ntour = nearest_neighbor(0)\nbest = tour_len(tour)\nscore = np.ones(3)\nfor _ in range(200):\n    kind = int(rng.choice(3, p=score / score.sum()))\n    cand = apply_op(tour, kind)\n    value = tour_len(cand)\n    if value + 1e-12 < tour_len(tour):\n        score[kind] += tour_len(tour) - value\n        tour = cand\n        best = min(best, value)\n    score *= 0.98\n    score = np.maximum(score, 0.05)\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "alns",
    "grasp",
    "tabu-search"
  ],
  "sources": [
    "Burke, E. K., Gendreau, M., Hyde, M., Kendall, G., Ochoa, G., Özcan, E., Qu, R. Hyper-heuristics: a survey of the state of the art. Journal of the Operational Research Society, 2013."
  ]
},
{
  "id": "quantum-annealing",
  "name": "量子退火",
  "nameEn": "Quantum Annealing",
  "summary": "在问题哈密顿量上加一个横向场，再把横向场慢慢降到 0。经典上用铃木-特罗特的路径积分蒙特卡洛来模拟这个过程。",
  "family": "其他元启发式",
  "tasks": [
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "QA",
    "SQA",
    "量子退火",
    "横向场"
  ],
  "principle": [
    {
      "title": "横向场不是温度",
      "paragraphs": [
        "量子退火解的是伊辛模型：自旋取 ±1，能量是 -Σ J_ij s_i s_j。退火开始时加上横向场 Γ Σ σ^x，系统处于容易混合的量子态；再把 Γ 慢慢降到 0，希望落到问题哈密顿量的基态。温度可以很低，混合靠的是横向场，不是热涨落。",
        "在经典计算机上做的是模拟量子退火。铃木-特罗特把横向场变成 P 层经典自旋之间的铁磁耦合，层间耦合在 Γ 大时较弱、Γ 小时变得极强，各层被迫取同一个自旋构型。层内仍是原来的伊辛相互作用，只是耦合被 P 除过。"
      ],
      "formula": {
        "tex": "J_{\\perp}=\\frac{T}{2}\\ln\\coth\\frac{\\Gamma}{P T}",
        "caption": "T 是路径积分使用的温度，P 是特罗特层数。Γ 从大降到小，J_perp 随之变大。"
      }
    },
    {
      "title": "更新是翻一个经典自旋",
      "paragraphs": [
        "状态是 P 层、每层 n 个自旋。每次随机选一层的一个自旋提议翻转，按 Metropolis 接受，能量差来自层内的伊辛邻居和上下两层同一个自旋的 J_perp。Γ 按日程下降，最后读任意一层的构型。",
        "示例是一条 8 自旋的铁磁链加纵向场，基态是全 +1。打印最后构型的能量与基态能量之差，0 表示落到了基态。这不是量子计算机上的物理退火，也不是量子遗传算法的振幅旋转。"
      ]
    },
    {
      "title": "和模拟退火",
      "paragraphs": [
        "模拟退火翻的是一个构型里的自旋，用温度批准变差。量子退火的副本之间有耦合，一个自旋要和上下层一致。问题如果有很厚的势垒、但量子隧穿能过去，两者的路径不同。示例的小链上两者都能到基态，差别在机制不在这个玩具的难度。"
      ]
    }
  ],
  "pros": [
    "横向场提供另一种离开局部构型的办法，不靠把温度升很高。",
    "路径积分形式可以用普通蒙特卡洛实现。",
    "和量子遗传、量子粒子群用的不是同一套状态。"
  ],
  "cons": [
    "层数 P 加大后，每次扫描的自旋数成倍增加。",
    "日程、温度和层数都影响是否真的停在基态。"
  ],
  "pitfalls": [
    {
      "title": "只在一层自旋上降温",
      "detail": "那就是模拟退火。必须有多层副本和层间耦合，才是特罗特形式的模拟量子退火。"
    },
    {
      "title": "Γ 不降到接近 0",
      "detail": "层间耦合不会把各层锁成同一个经典构型，读出来的仍是混合态。"
    }
  ],
  "knobs": [
    {
      "name": "层数 P",
      "hint": "越大越接近连续虚时，也越贵。示例用 6。"
    },
    {
      "name": "横向场日程",
      "hint": "从大于问题耦合的值降到接近 0。降太快会冻在激发态。"
    }
  ],
  "python": [
    {
      "filename": "quantum_annealing.py",
      "caption": "8 自旋铁磁链的模拟量子退火。6 层特罗特副本，横向场从大到小，打印与基态的能量差。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(40)\nn, layers = 8, 6\nspins = rng.choice([-1, 1], size=(layers, n))\ntemperature = 0.4\nground = -(n - 1) - 0.5 * n\n\ndef energy_diff(spins, layer, i, perp):\n    s = spins[layer, i]\n    field = 0.5\n    left = spins[layer, i - 1] if i else 0\n    right = spins[layer, i + 1] if i + 1 < n else 0\n    classical = s * (left + right + field)\n    up = spins[(layer + 1) % layers, i]\n    down = spins[(layer - 1) % layers, i]\n    quantum = perp * s * (up + down)\n    return 2 * (classical + quantum)\n\nbest_gap = 1e9\nfor step in range(400):\n    gamma = 2.0 * (1 - step / 399) + 0.02\n    arg = np.clip(gamma / (layers * temperature), 1e-6, 20)\n    perp = 0.5 * temperature * np.log(np.cosh(arg) / np.sinh(arg))\n    for _ in range(n * layers):\n        layer = int(rng.integers(0, layers))\n        i = int(rng.integers(0, n))\n        delta = energy_diff(spins, layer, i, float(perp))\n        if delta <= 0 or rng.random() < np.exp(-delta / temperature):\n            spins[layer, i] *= -1\n    conf = spins[0]\n    energy = -np.sum(conf[:-1] * conf[1:]) - 0.5 * np.sum(conf)\n    best_gap = min(best_gap, float(energy - ground))\nprint(\"best\", round(best_gap, 6))\n"
    }
  ],
  "related": [
    "simulated-annealing",
    "quantum-ga",
    "quantum-pso"
  ],
  "sources": [
    "Kadowaki, T., Nishimori, H. Quantum annealing in the transverse Ising model. Physical Review E, 1998."
  ]
}
];
