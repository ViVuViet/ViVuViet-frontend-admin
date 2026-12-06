"use client";

import { useState } from "react";

export function useTaiXeConfirmBody() {
  const [note, setNote] = useState("");

  return { note, setNote };
}
