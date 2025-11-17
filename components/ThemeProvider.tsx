'use client';
import React, { useMemo, useEffect, useState } from 'react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { BusinessInfo } from '@/lib/types';
import { usePathname } from 'next/navigation';

function hexToHsl(hex: string): string | null {
    if (!hex || !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex)) {
        return null;
    }
    
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
    }

    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    
    const hValue = Math.round(h * 360);
    const sValue = Math.round(s * 100);
    const lValue = Math.round(l * 100);
    
    return `${hValue}, ${sValue}%, ${lValue}%`;
}

function ThemeStyleUpdater() {
    const firestore = useFirestore();
  
    const businessInfoRef = useMemoFirebase(
      () => (firestore ? doc(firestore, 'businessInfo', 'main') : null),
      [firestore]
    );
    const { data: businessInfo } = useDoc<BusinessInfo>(businessInfoRef);
  
    const themeColor = useMemo(() => businessInfo?.themeColor, [businessInfo]);

    useEffect(() => {
        if (themeColor) {
            const accentHsl = hexToHsl(themeColor);
            if (accentHsl) {
                document.documentElement.style.setProperty('--accent', accentHsl);
                document.documentElement.style.setProperty('--ring', accentHsl);
            }
        }
    }, [themeColor]);

    return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ThemeStyleUpdater />
            {children}
        </>
    );
}
