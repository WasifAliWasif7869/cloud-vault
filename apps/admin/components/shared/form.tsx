"use client";
import React, { createContext, useContext } from "react";
import {
  FieldValues,
  FormProvider as ReactHookFormProvider,
  useForm,
  useFormContext as useReactHookFormContext,
} from "react-hook-form";

const DisabledContext = createContext({
  disabled: false,
  isPending: false,
});

interface FormProviderProps<T extends FieldValues> {
  form: ReturnType<typeof useForm<T>>;
  children: React.ReactNode;
  disabled?: boolean;
  isPending?: boolean;
  onSubmit: () => void;
  className?: HTMLElement["className"];
}

const FormProvider = <T extends FieldValues>({
  form,
  children,
  disabled = false,
  isPending = false,
  onSubmit,
  className,
}: FormProviderProps<T>) => {
  return (
    <ReactHookFormProvider {...form}>
      <form onSubmit={onSubmit} className={className} noValidate>
        <DisabledContext.Provider value={{ disabled, isPending }}>
          {children}
        </DisabledContext.Provider>
      </form>
    </ReactHookFormProvider>
  );
};

const useFormContext = <T extends FieldValues>() => {
  const { disabled, isPending } = useContext(DisabledContext);
  const form = useReactHookFormContext<T>();
  return { ...form, disabled, isPending };
};

export { FormProvider, useFormContext };
