# React Hook Form and Zod

Use the project's existing form library and schema validation. Validate at the
boundary, preserve input while submitting, and show field-specific errors.

```tsx
// src/pages/home/models/hostForm.ts
import { z } from "zod";

export const HostFormSchema = z.object({
  hostUrl: z.string().trim().url("Enter a valid host URL"),
});

export type HostFormValues = z.infer<typeof HostFormSchema>;
```

```tsx
// src/pages/home/components/HostForm.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  HostFormSchema,
  type HostFormValues,
} from "../models/hostForm";

type HostFormProps = {
  onSubmitHost: (hostUrl: string) => Promise<void>;
};

const HostForm = ({ onSubmitHost }: HostFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<HostFormValues>({
    resolver: zodResolver(HostFormSchema),
    mode: "onChange",
    defaultValues: { hostUrl: "" },
  });

  const onSubmit = async (values: HostFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmitHost(values.hostUrl);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="host-url">Host address</label>
      <input id="host-url" {...register("hostUrl")} />
      {errors.hostUrl && <p role="alert">{errors.hostUrl.message}</p>}
      <button type="submit" disabled={!isValid || isSubmitting}>
        {isSubmitting ? "Connecting…" : "Connect"}
      </button>
    </form>
  );
};
```

Adapt the primitives to the target design system. Never disable a submit button
without making the reason understandable through validation or visible
supporting text. Show request-level errors separately from field errors.
