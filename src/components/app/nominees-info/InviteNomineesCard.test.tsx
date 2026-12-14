// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { InviteNomineesCard } from "./InviteNomineesCard";

describe("InviteNomineesCard", () => {
  afterEach(cleanup);

  it("shows the title, the description and one link per nominee kind", () => {
    render(<InviteNomineesCard />);
    expect(screen.getByRole("heading", { name: "Inscribe a tus nominados" })).toBeTruthy();
    expect(
      screen.getByText(
        "Puedes postular e inscribir a nominados nacionales o internacionales, recuerda que tienes 3 cupos para cada uno y tu galería, debe tener una relación activa con cada uno de ellos.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Nacionales" }).getAttribute("href")).toBe(
      "/tus-nominados/nacionales",
    );
    expect(screen.getByRole("link", { name: "Internacionales" }).getAttribute("href")).toBe(
      "/tus-nominados/internacionales",
    );
  });
});
