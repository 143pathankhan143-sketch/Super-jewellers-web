import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  baseConfig,
  seedProducts,
  loadConfig,
  loadProducts,
  publicProducts,
  type Config,
  type Product,
} from "./store";
interface StoreState {
  config: Config;
  products: Product[];
  ready: boolean;
  publicProducts: Product[];
}
const StoreContext = createContext<StoreState>({
  config: baseConfig,
  products: seedProducts,
  ready: false,
  publicProducts: publicProducts(seedProducts),
});
export function StoreProvider({
  children,
  initialConfig = baseConfig,
}: {
  children: ReactNode;
  initialConfig?: Config;
}) {
  const [state, setState] = useState({
    config: initialConfig,
    products: seedProducts,
    ready: false,
  });
  useEffect(() => {
    const load = () =>
      setState({
        config: loadConfig(initialConfig),
        products: loadProducts(),
        ready: true,
      });
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, [initialConfig]);
  const visible = useMemo(
    () => publicProducts(state.products),
    [state.products],
  );
  const value = useMemo(
    () => ({ ...state, publicProducts: visible }),
    [state, visible],
  );
  return <StoreContext value={value}>{children}</StoreContext>;
}
export function useStore() {
  return useContext(StoreContext);
}
