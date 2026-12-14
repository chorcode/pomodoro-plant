import { render, screen } from '@testing-library/react';
import PlantView from '../components/PlantView';

test("0分のときは種の段階で表示される", () => {
    render(<PlantView totalMinutes={0} />);
    expect(screen.getByTestId("plant")).toHaveAttribute("data-stage", "0");
    expect(screen.getByText("種（合計 0 分）")).toBeInTheDocument();
});

test("100分のときは若木の段階で表示される", () => {
  render(<PlantView totalMinutes={100} />);
  expect(screen.getByTestId("plant")).toHaveAttribute("data-stage", "2");
});

test("段階に対応したSVGの画像を表示する", () => {
  render(<PlantView totalMinutes={25} />);
  expect(
    screen.getByRole("img", { name: "芽の段階の植物" })
  ).toHaveAttribute("src", expect.stringContaining("stage-1.svg"));
});