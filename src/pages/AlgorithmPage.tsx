import { Link, useParams } from "react-router-dom";
import { algorithmMap, taskMap } from "../content";
import { CodeBlock } from "../components/CodeBlock";
import { Formula, Rich } from "../components/RichText";
import { useTitle } from "../lib/useTitle";

export function AlgorithmPage() {
  const { algorithmId = "" } = useParams();
  const algorithm = algorithmMap[algorithmId];
  useTitle(algorithm ? algorithm.name : "未找到算法");
  if (!algorithm) {
    return (
      <div className="missing">
        <h1>没有这个算法</h1>
        <Link to="/">返回目录</Link>
      </div>
    );
  }
  const related = algorithm.related.map((id) => algorithmMap[id]).filter((item) => item !== undefined);

  return (
    <article className="method-layout">
      <header className="method-head">
        <p className="kicker">{algorithm.family}</p>
        <h1>{algorithm.name}</h1>
        <p className="en-title">{algorithm.nameEn}</p>
        <p className="lede">{algorithm.summary}</p>
        <ul className="tag-row links">
          {algorithm.tasks.map((id) => (
            <li key={id}>
              <Link to={`/tasks/${id}`}>{taskMap[id].name}</Link>
            </li>
          ))}
        </ul>
        <p className="libraries">常见实现：{algorithm.libraries.join("、")}</p>
      </header>

      <aside className="method-code">
        <h2>Python 用法</h2>
        {algorithm.python.map((sample) => (
          <div key={sample.filename} className="sample">
            <p>{sample.caption}</p>
            <CodeBlock filename={sample.filename} code={sample.code} />
            <p className="requires">依赖 {sample.requires}。网页只展示代码，在本地运行。</p>
          </div>
        ))}
      </aside>

      <div className="method-main">
        <section id="principle">
          <h2>运作原理</h2>
          {algorithm.principle.map((block, index) => (
            <section key={block.title} className="block">
              <h3>
                <span>{index + 1}</span>
                {block.title}
              </h3>
              {block.paragraphs.map((paragraph) => (
                <p key={paragraph}>
                  <Rich text={paragraph} />
                </p>
              ))}
              {block.formula ? (
                <figure className="formula-block">
                  <Formula tex={block.formula.tex} display />
                  {block.formula.caption ? (
                    <figcaption>
                      <Rich text={block.formula.caption} />
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
              {block.steps ? (
                <ol className="steps">
                  {block.steps.map((step) => (
                    <li key={step}>
                      <Rich text={step} />
                    </li>
                  ))}
                </ol>
              ) : null}
            </section>
          ))}
        </section>

        <section id="tradeoffs" className="tradeoffs">
          <h2>优缺点</h2>
          <div>
            <div>
              <h3>优点</h3>
              <ul>
                {algorithm.pros.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>缺点</h3>
              <ul>
                {algorithm.cons.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="pitfalls">
          <h2>常见坑</h2>
          <div className="pitfall-list">
            {algorithm.pitfalls.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="knobs">
          <h2>关键旋钮</h2>
          <dl className="knobs">
            {algorithm.knobs.map((knob) => (
              <div key={knob.name}>
                <dt>{knob.name}</dt>
                <dd>{knob.hint}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="method-related">
        <h2>相关算法</h2>
        <div className="related-grid">
          {related.map((item) => (
            <Link key={item.id} to={`/algorithms/${item.id}`}>
              <span>{item.family}</span>
              <strong>{item.name}</strong>
              <em>{item.nameEn}</em>
            </Link>
          ))}
        </div>
        <h2>进一步阅读</h2>
        <ul className="sources">
          {algorithm.sources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
