import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { tee } from "@/lib/fixtures";
import { ImageCompare } from "./image-compare";

const photos = { before: tee.images[0]!, after: tee.images[1]! };

describe("states (context.json)", () => {
  it("default: both photos with alt text, split in the middle", () => {
    render(<ImageCompare {...photos} />);
    expect(screen.getByAltText(photos.before.alt)).toHaveStyle({ clipPath: "inset(0 50% 0 0)" });
    expect(screen.getByAltText(photos.after.alt)).toBeInTheDocument();
    expect(screen.getByRole("slider")).toHaveValue("50");
  });

  it("edge: the almost covered side loses its label", () => {
    render(<ImageCompare {...photos} defaultPosition={10} />);
    expect(screen.getByText("Before")).toHaveClass("opacity-0");
    expect(screen.getByText("After")).not.toHaveClass("opacity-0");
  });

  it("loading: skeleton keeps the aspect ratio", () => {
    const { container } = render(<ImageCompare {...photos} loading imageAspect="1 / 1" />);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveStyle({ aspectRatio: "1 / 1" });
  });
});

describe("behavior contract", () => {
  it("moving the slider moves the reveal, reports it and speaks it", () => {
    const onPositionChange = vi.fn();
    render(<ImageCompare {...photos} onPositionChange={onPositionChange} />);
    const slider = screen.getByRole("slider", { name: "Compare the two photos" });
    fireEvent.change(slider, { target: { value: "30" } });
    expect(onPositionChange).toHaveBeenCalledWith(30);
    expect(screen.getByAltText(photos.before.alt)).toHaveStyle({ clipPath: "inset(0 70% 0 0)" });
    expect(slider).toHaveAttribute("aria-valuetext", "30% before");
  });

  it("keeps the photo unmirrored on right-to-left pages", () => {
    const { container } = render(<div dir="rtl"><ImageCompare {...photos} /></div>);
    expect(container.querySelector("[dir=ltr]")).toBeInTheDocument();
  });
});

describe("a11y", () => {
  it("zero axe violations", async () => {
    const { container } = render(<><ImageCompare {...photos} /><ImageCompare {...photos} loading /></>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
