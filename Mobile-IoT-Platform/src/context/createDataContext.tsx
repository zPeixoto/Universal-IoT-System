import React, { useReducer, Dispatch } from 'react';

interface Action {
  [key: string]: (dispatch: Dispatch<any>) => any;
}

export default (reducer: any, actions: Action, defaultValue: any) => {
  const Context = React.createContext({});

  const Provider = ({ children }: { children: React.ReactNode }) => {
    const [state, dispatch] = useReducer(reducer, defaultValue);

    const boundActions: Action  = {};

    for (const key in actions) {
      boundActions[key] = actions[key](dispatch);
    }

    return (
      <Context.Provider value={{ state, ...boundActions }}>{children}</Context.Provider>
    );
  };

  return { Provider, Context };
};

