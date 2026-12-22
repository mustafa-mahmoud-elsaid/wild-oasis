import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";
import ButtonIcon from "./ButtonIcon";
import { useDarkMode } from "../context/DarkModeContext";

function DarkModeToggle() {
  const { isDark, toggleDarkMode } = useDarkMode();

  return (
    <ButtonIcon>
      {isDark ? (
        <HiOutlineSun onClick={toggleDarkMode} />
      ) : (
        <HiOutlineMoon onClick={toggleDarkMode} />
      )}
    </ButtonIcon>
  );
}

export default DarkModeToggle;
