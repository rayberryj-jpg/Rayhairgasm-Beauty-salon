import { createFileRoute } from "@tanstack/react-router";
import { SimpleList } from "@/components/admin/SimpleList";
import { Pill } from "@/components/admin/AdminUi";

export const Route = createFileRoute("/_authenticated/admin/testimonials")({ component: TestimonialsAdmin });

function TestimonialsAdmin() {
  return (
    <SimpleList
      table="testimonials"
      title="Testimonials"
      description="Only add genuine reviews, using a name the client has approved. The section stays hidden until you add one."
      noun="testimonial"
      defaults={{ display_name: "", quote: "", service: "", is_published: true }}
      fields={[
        { name: "display_name", label: "Client display name", type: "text", required: true, placeholder: "e.g. Jasmine R." },
        { name: "quote", label: "Their words", type: "textarea", rows: 4, max: 600 },
        { name: "service", label: "Service (optional)", type: "text" },
        { name: "is_published", label: "Show on website", type: "switch" },
      ]}
      itemTitle={(r) => r.display_name as string}
      itemSubtitle={(r) => r.quote as string}
      badge={(r) => (!r.is_published ? <Pill>Hidden</Pill> : null)}
    />
  );
}
