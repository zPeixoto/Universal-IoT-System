import React, { useReducer } from 'react';

export default (reducer: any, actions: any, defaultValue: any) => {
  const Context = React.createContext({});

  const Provider = ({ children }: { children: React.ReactNode }) => {
    const [state, dispatch] = useReducer(reducer, defaultValue);

    const boundActions = {};

    for (const key in actions) {
      boundActions[key] = actions[key](dispatch);
    }

    return (
      <Context.Provider value={{ state, ...boundActions }}>{children}</Context.Provider>
    );
  };

  return { Provider, Context };
};

