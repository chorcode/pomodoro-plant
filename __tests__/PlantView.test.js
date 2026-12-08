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