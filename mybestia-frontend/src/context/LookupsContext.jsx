import { createContext, useContext } from "react";

const LookupsContext = createContext(null);

export const LookupsProvider = ({ value, children }) => (
  <LookupsContext.Provider value={value}>{children}</LookupsContext.Provider>
);

export const useLookups = () => useContext(LookupsContext);

export const labelOf = (list, code) =>
  list?.find((item) => item.code === code)?.label || code || "-";
