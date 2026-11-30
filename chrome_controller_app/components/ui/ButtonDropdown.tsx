import { ActivityIndicator, PressableProps, View } from "react-native"
import { Button } from "./Button"
import { CustomText } from "./CustomText"
import { cn } from "@/etc/utils"
import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react-native"
import { colors } from "@/constants/colors"

type ButtonDropdownProps = PressableProps & {
    children: React.ReactNode;
    options: Record<string, () => void>;
    theme?: 'primary' | 'secondary';
}

export const ButtonDropdown = ({className, options, theme = 'primary', children, ...props}: ButtonDropdownProps) => {
    const [expand, setExpand] = useState(false);

    const iconColor = theme === 'primary' ? colors.background : colors.text;
    
    return (
        <View className={cn("flex-row gap-[1px]", className)}>
            <Button className={cn("flex-row gap-2 rounded-s-full flex-1", theme === "primary" && 'bg-primary')} {...props}>
                {children}
            </Button>
            <View className="relative">
                <Button className={cn("rounded-none flex-1", expand ? 'rounded-tr-3xl' : 'rounded-e-full', theme === 'primary' && 'bg-primary')} disabled={Object.keys(options).length === 0} onPress={() => setExpand(!expand)}>
                    {
                        expand ?
                        <ChevronUp color={iconColor} /> :
                        <ChevronDown color={iconColor}/>
                    }
                </Button>
                {
                    expand &&
                    <View className={cn("absolute w-32 top-full right-0 p-2 rounded-b-2xl border-t border-background", theme === 'primary' ? 'bg-primary' : 'bg-background-light')}>
                        {
                            Object.entries(options).map(([option, callback]) => 
                                <Button key={option} className="bg-transparent" onPress={callback}>
                                    <CustomText className={cn(theme === 'primary' ? "text-background" : "text-text")}>{option}</CustomText>
                                </Button>
                            )
                        }
                    </View>
                }
            </View>
        </View>
    )
}