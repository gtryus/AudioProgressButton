import { useEffect, useRef, useState } from "react";
import Box, { type BoxProps } from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Fab from "@mui/material/Fab";
import { FaPlay, FaPause } from "react-icons/fa";
import { styled, useTheme } from "@mui/material";

// see: https://mui.com/material-ui/customization/how-to-customize/
interface StyledBoxProps extends BoxProps {
  size?: number;
}
const StyledBox = styled(Box, {
  shouldForwardProp: prop => prop !== "size" && prop !== "bgColor",
})<StyledBoxProps>(({ size }) => ({
  "& .MuiFab-root": {
    width: size ? `${size}px!important` : "30px",
    height: size ? `${size}px!important` : "30px",
    minHeight: size ? `${size}px!important` : "30px",
  },
}));

interface AudioProgressButtonProps {
  src: string;
  size?: number;
  bgColor?: string;
}

export default function AudioProgressButton(props: AudioProgressButtonProps) {
  const { src, size = 20, bgColor = "#ecf7f3ff" } = props;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef<number>(undefined);
  const theme = useTheme();
  const color = theme.palette.getContrastText(bgColor);

  const handleProgress = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        const newValue = Math.floor((current / duration) * 100);
        setProgress(newValue);
      }
    }
  };

  const toggle = () => {
    if (!playing) {
      audioRef.current?.play();
      progressInterval.current = setInterval(handleProgress, 500);
    } else {
      audioRef.current?.pause();
      clearInterval(progressInterval.current);
    }
  };

  useEffect(() => {
    return () => {
      clearInterval(progressInterval.current);
    };
  }, []);

  const handleAudioEnded = () => {
    clearInterval(progressInterval.current);
    setPlaying(false);
    setProgress(0);
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <StyledBox sx={{ m: 1, position: "relative" }} size={size}>
        <Fab
          aria-label="play-pause"
          sx={{ backgroundColor: bgColor, color: color }}
          onClick={() => {
            toggle();
            setPlaying(!playing);
          }}
        >
          {playing ? <FaPause size={size / 2} /> : <FaPlay size={size / 2} />}
        </Fab>
        {Math.round(progress) !== 0 && (
          <CircularProgress
            variant="determinate"
            value={progress}
            size={size + 10}
            sx={{
              color: color,
              position: "absolute",
              top: -1,
              left: -4,
              zIndex: 1,
            }}
          />
        )}
      </StyledBox>
      <audio ref={audioRef} src={src} onEnded={handleAudioEnded} />
    </Box>
  );
}
