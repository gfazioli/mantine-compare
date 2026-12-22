import { Box, Image, Text } from '@mantine/core';
import React from 'react';
import { Compare } from './Compare';

export default { title: 'Compare' };

export function Usage() {
  return (
    <Compare
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Before
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            After
          </Text>
        </Box>
      }
    />
  );
}

export function WithWidth() {
  return (
    <Compare
      w={300}
      radius={16}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Before
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            After
          </Text>
        </Box>
      }
    />
  );
}

export function WithImages() {
  return (
    <Compare
      leftSection={
        <Image
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop"
          alt="Before"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
      rightSection={
        <Image
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop"
          alt="After"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
    />
  );
}

export function Angle90() {
  return (
    <Compare
      angle={90}
      leftSection={
        <Image
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop"
          alt="Before"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
      rightSection={
        <Image
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop"
          alt="After"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
    />
  );
}

export function Angle30() {
  return (
    <Compare
      angle={30}
      leftSection={
        <Image
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop"
          alt="Before"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
      rightSection={
        <Image
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop"
          alt="After"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
    />
  );
}

export function FixedVariant() {
  return (
    <Compare
      variant="fixed"
      defaultPosition={30}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Fixed at 30%
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            No Interaction
          </Text>
        </Box>
      }
    />
  );
}

export function HoverVariant() {
  return (
    <Compare
      variant="hover"
      leftSection={
        <Image
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop"
          alt="Before"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
      rightSection={
        <Image
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop"
          alt="After"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      }
    />
  );
}

export function CustomAspectRatio() {
  return (
    <Compare
      aspectRatio="4/3"
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            4:3 Ratio - Left
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            4:3 Ratio - Right
          </Text>
        </Box>
      }
    />
  );
}

export function WithCustomPosition() {
  return (
    <Compare
      defaultPosition={75}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            75% Position
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(to right, #43e97b 0%, #38f9d7 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Started at 75%
          </Text>
        </Box>
      }
    />
  );
}

export function WithCallback() {
  const [position, setPosition] = React.useState(50);

  return (
    <div>
      <Text mb="md">Current position: {position.toFixed(2)}%</Text>
      <Compare
        onPositionChange={setPosition}
        leftSection={
          <Box
            style={{
              background: 'linear-gradient(to bottom, #a8edea 0%, #fed6e3 100%)',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text size="xl" fw={700}>
              Drag to see position
            </Text>
          </Box>
        }
        rightSection={
          <Box
            style={{
              background: 'linear-gradient(to bottom, #ffecd2 0%, #fcb69f 100%)',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text size="xl" fw={700}>
              Position tracked
            </Text>
          </Box>
        }
      />
    </div>
  );
}

export function KeyboardNavigation() {
  const [pos, setPos] = React.useState(50);
  return (
    <div>
      <Text size="sm" mb="xs">
        Position: {pos}% — Use arrow keys (±1%), Shift+arrow (±10%), Home/End
      </Text>
      <Compare
        w={500}
        defaultPosition={50}
        onPositionChange={setPos}
        leftSection={
          <Box
            style={{
              background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text size="xl" c="white" fw={700}>
              Before
            </Text>
          </Box>
        }
        rightSection={
          <Box
            style={{
              background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text size="xl" c="white" fw={700}>
              After
            </Text>
          </Box>
        }
      />
    </div>
  );
}

export function WithLabels() {
  return (
    <Compare
      w={500}
      leftLabel="Before"
      rightLabel="After"
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Left
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Right
          </Text>
        </Box>
      }
    />
  );
}

export function Disabled() {
  return (
    <Compare
      w={500}
      disabled
      defaultPosition={35}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
    />
  );
}

export function AutoPlay() {
  return (
    <Compare
      w={500}
      autoPlay
      autoPlaySpeed={40}
      leftLabel="Original"
      rightLabel="Enhanced"
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
    />
  );
}

export function SliderStyling() {
  return (
    <Compare
      w={500}
      sliderColor="cyan"
      sliderWidth={4}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
    />
  );
}

export function HandleOnly() {
  return (
    <Compare
      w={500}
      handleOnly
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
          }}
        />
      }
    />
  );
}

export function WithDragBounds() {
  return (
    <Compare
      w={500}
      minDragBound={20}
      maxDragBound={80}
      leftSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Min 20%
          </Text>
        </Box>
      }
      rightSection={
        <Box
          style={{
            background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="xl" c="white" fw={700}>
            Max 80%
          </Text>
        </Box>
      }
    />
  );
}

const gradients = {
  leftSection: <Box h="100%" bg="linear-gradient(45deg, #667eea 0%, #764ba2 100%)" />,
  rightSection: <Box h="100%" bg="linear-gradient(45deg, #f093fb 0%, #f5576c 100%)" />,
  leftLabel: 'Before',
  rightLabel: 'After',
};

export function SliderVariants() {
  return (
    <Box style={{ display: 'grid', gap: 16, width: 500 }}>
      {(['white', 'black'] as const).map((bg) =>
        (['contrast', 'solid'] as const).map((sliderVariant) => (
          <Compare
            key={bg + sliderVariant}
            aspectRatio="4/1"
            sliderVariant={sliderVariant}
            leftSection={<Box h="100%" bg={bg} />}
            rightSection={<Box h="100%" bg={bg} />}
          />
        ))
      )}
    </Box>
  );
}

export function LabelsAtEveryAngle() {
  return (
    <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 240px)', gap: 16 }}>
      {[0, 30, 90, 150, 180, 210, 270, 330].map((angle) => (
        <Compare key={angle} angle={angle} {...gradients} />
      ))}
    </Box>
  );
}

export function PressAnywhere() {
  return (
    <Compare
      w={500}
      changePositionOnPress
      {...gradients}
      leftSection={
        <Box h="100%" p={60} bg="blue.2">
          <a href="#link">Link</a> <button type="button">Button</button> <input />
        </Box>
      }
    />
  );
}

export function CustomHandle() {
  return (
    <Compare
      w={500}
      angle={30}
      handle={
        <Text px="sm" bg="white" c="black" size="xs" bdrs="xl" lh="28px">
          Before | After
        </Text>
      }
      {...gradients}
    />
  );
}

export function WithoutHandle() {
  return <Compare w={500} withHandle={false} {...gradients} />;
}

export function HoverResetOnLeave() {
  return <Compare w={500} variant="hover" withHandle hoverResetOnLeave {...gradients} />;
}

export function TransitionAndBoundMarks() {
  return (
    <Compare
      w={500}
      angle={30}
      transition={300}
      withBoundMarks
      minDragBound={15}
      maxDragBound={85}
      {...gradients}
    />
  );
}

export function AutoPlayDwell() {
  return (
    <Compare
      w={500}
      autoPlay
      autoPlayDwell={700}
      autoPlayEasing="ease-in-out"
      minDragBound={8}
      maxDragBound={92}
      {...gradients}
    />
  );
}
