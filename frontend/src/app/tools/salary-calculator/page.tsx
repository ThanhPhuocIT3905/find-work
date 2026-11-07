import type { Metadata } from "next";
import SalaryCalculatorClient from "./SalaryCalculatorClient";

export const metadata: Metadata = {
  title: "Tính lương Gross - Net",
  description:
    "Công cụ tính lương Gross sang Net và Net sang Gross, bao gồm bảo hiểm bắt buộc và thuế thu nhập cá nhân.",
};

export default function SalaryCalculatorPage() {
  return <SalaryCalculatorClient />;
}
