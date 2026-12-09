import { useEffect } from "react";

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === "启发式算法手册" ? title : `${title} · 启发式算法手册`;
  }, [title]);
}
