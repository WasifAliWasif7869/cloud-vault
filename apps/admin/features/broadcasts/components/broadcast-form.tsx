"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { SendIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputField from "@/components/shared/input-field";
import SectionCard from "@/components/shared/section-card";
import SelectField from "@/components/shared/select-field";
import TextareaField from "@/components/shared/textarea-field";
import {
  AUDIENCE_OPTIONS,
  DEFAULT_BROADCAST,
  TONE_OPTIONS,
} from "../lib/broadcasts";
import {
  broadcastSchema,
  type BroadcastFormValues,
} from "../schemas/broadcast.schema";
import BroadcastPreview from "./broadcast-preview";
import ConfirmBroadcastDialog from "./confirm-broadcast-dialog";

export default function BroadcastForm() {
  const [pending, setPending] = useState<BroadcastFormValues | null>(null);
  const form = useForm<BroadcastFormValues>({
    resolver: standardSchemaResolver(broadcastSchema),
    defaultValues: DEFAULT_BROADCAST,
  });

  return (
    <SectionCard title="New broadcast">
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(setPending)}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="flex flex-col gap-4">
          <InputField
            name="title"
            label="Title"
            placeholder="Scheduled maintenance on Sunday"
            autoComplete="off"
            required
          />
          <TextareaField
            name="message"
            label="Message"
            rows={5}
            maxLength={1000}
            placeholder="What do people need to know?"
            description="Up to 1,000 characters."
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              name="tone"
              label="Tone"
              options={TONE_OPTIONS}
              className="w-full"
            />
            <SelectField
              name="audience"
              label="Audience"
              options={AUDIENCE_OPTIONS}
              className="w-full"
            />
          </div>
          <div className="flex justify-end">
            <FormButton type="submit" variant="brand">
              <SendIcon />
              Review and send
            </FormButton>
          </div>
        </div>
        <BroadcastPreview />
      </FormProvider>
      {pending && (
        <ConfirmBroadcastDialog
          broadcast={pending}
          onClose={() => setPending(null)}
          onSent={() => {
            setPending(null);
            form.reset(DEFAULT_BROADCAST);
          }}
        />
      )}
    </SectionCard>
  );
}
