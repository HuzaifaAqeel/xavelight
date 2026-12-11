import { useNavigate } from '@tanstack/react-router';
import TinctureSlosh from './TinctureSlosh';

// Header "Book a Call" button: the TinctureSlosh water button, sized to the
// header slot (240x60). The component scales its button from the frame, so
// buttonWidth/buttonHeight are reference units that render a 220x48 pill
// centred in the slot. Pink dye replaced with the site's lime green.
export function BookCallButton() {
  const navigate = useNavigate();
  return (
    <div className="hx-book-call-btn">
      <TinctureSlosh
        label="Book a Call"
        buttonWidth={2933}
        buttonHeight={640}
        radius={320}
        background="transparent"
        colors={{ base: "#FFFFFF" }}
        reflection={{ intensity: 0 }}
        advanced={{ vignette: 0, depth: 5, gloss: 0 }}
        onClick={() => {
          void navigate({ to: '/book-call' });
        }}
      />
    </div>
  );
}
