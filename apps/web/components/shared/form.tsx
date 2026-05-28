"use client";
import React, { createContext, useContext } from "react";
import {
  FieldValues,
  FormProvider as ReactHookFormProvider,
  useForm,
  useFormContext as useReactHookFormContext,
} from "react-hook-form";

const DisabledContext = createContext(false);

interface FormProviderProps<T extends FieldValues> {
  form: ReturnType<typeof useForm<T>>;
  children: React.ReactNode;
  disabled?: boolean;
  onSubmit: () => void;
  className?: HTMLElement["className"];
}

const FormProvider = <T extends FieldValues>({
  form,
  children,
  disabled = false,
  onSubmit,
  className,
}: FormProviderProps<T>) => {
  return (
    <ReactHookFormProvider {...form}>
      <form onSubmit={onSubmit} className={className}>
        <DisabledContext.Provider value={disabled}>
          {children}
        </DisabledContext.Provider>
      </form>
    </ReactHookFormProvider>
  );
};

const useFormContext = <T extends FieldValues>() => {
  const disabled = useContext(DisabledContext);
  const form = useReactHookFormContext<T>();
  return { ...form, disabled: disabled };
};

export { FormProvider, useFormContext };
