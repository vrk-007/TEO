// src/components/GradientText.tsx

import React from 'react';
import { Text, TextProps } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';

interface GradientTextProps extends TextProps {
  colors?: string[];
}

export const GradientText: React.FC<GradientTextProps> = ({ 
  colors = Colors.gradients.gold, 
  style, 
  ...props 
}) => {
  return (
    <MaskedView maskElement={<Text style={style} {...props} />}>
      <LinearGradient
        // We cast this to 'any' to prevent strict type complaints, 
        // as Colors.gradients.gold is a simple string array.
        colors={colors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[style, { opacity: 0 }]} {...props} />
      </LinearGradient>
    </MaskedView>
  );
};