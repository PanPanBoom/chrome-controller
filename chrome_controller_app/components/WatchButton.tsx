import { ActivityIndicator, PressableProps, View, ViewProps } from "react-native";
import { Button } from "./ui/Button";
import { useContext, useEffect, useState } from "react";
import { isShowAvailable, sendShowCast } from "@/server/api";
import { AppContext } from "@/contexts/appContext";
import { Ban, ChevronDown, ChevronUp, Play, RotateCcw } from "lucide-react-native";
import { CustomText } from "./ui/CustomText";
import { colors } from "@/constants/colors";
import { cn, parseFRDate } from "@/etc/utils";
import { ButtonDropdown } from "./ui/ButtonDropdown";

type WatchButtonProps = ViewProps & {
    showId: string;
    episodeInfo?: {
        season: number;
        episode: number;
    };
    release_date?: string;
    nextStartTime?: number;
    shouldCheck?: boolean;
}

export const WatchButton = ({ showId, episodeInfo, nextStartTime = 0, shouldCheck = true, className, ...props }: WatchButtonProps) => {
    const { server } = useContext(AppContext);
    const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
    const [sources, setSources] = useState<{
        name: string,
        language: string
    }[]>([]);
    const [expand, setExpand] = useState(false);

    const visible = !(showId.includes('person') || (props.release_date && parseFRDate(props.release_date) > new Date()));

    useEffect(() => {
        if(shouldCheck && visible)
        {
            setIsAvailable(null);
            setSources([]);
            isShowAvailable(
                server.ip,
                (msg) => {
                    switch(msg.type)
                    {
                        case "availability":
                            setIsAvailable(msg.available);
                            break;

                        case "sources":
                            setSources(msg.sources);
                            break;

                        default:
                            console.log('Error fetching availability');
                            break;
                    }
                }, 
                showId, 
                episodeInfo
            );
        }
    }, [shouldCheck]);

    if(!visible)
        return null;

    return (
        <View className={cn("flex-1 gap-2", className)}>
            <ButtonDropdown
                className="z-50"
                disabled={isAvailable === null || isAvailable === false}
                onPress={() => sendShowCast(server.ip, 'tmdb', showId, episodeInfo, nextStartTime ?? 0)}
                options={Object.fromEntries(sources.map(source => [
                    `${source.name} (${source.language})`,
                    () => sendShowCast(server.ip, 'tmdb', showId, episodeInfo, nextStartTime, source.name, source.language)
                ]))}
            >
                {
                    isAvailable === null ?
                    <ActivityIndicator /> :
                    (
                        isAvailable === false ?
                        <Ban color={colors.background} size={20}/> :
                        <Play color={colors.background} fill={colors.background} size={20}/>
                    )
                }
                <CustomText numberOfLines={1} className="text-background text-lg">
                    {
                        isAvailable === false ?
                        "Indisponible" :
                        `${nextStartTime ?
                        "Reprendre" :
                        "Regarder"} ${showId.includes('tv') ? `S${episodeInfo?.season ?? 1}:E${episodeInfo?.episode ?? 1}` : ''}`
                    }
                </CustomText>
            </ButtonDropdown>
            {
                nextStartTime > 0 &&
                <ButtonDropdown
                    className="z-40"
                    theme='secondary'
                    disabled={isAvailable === null || isAvailable === false}
                    onPress={() => sendShowCast(server.ip, 'tmdb', showId, episodeInfo, 0)}
                    options={Object.fromEntries(sources.map(source => [
                        `${source.name} (${source.language})`,
                        () => sendShowCast(server.ip, 'tmdb', showId, episodeInfo, 0, source.name, source.language)
                    ]))}
                >
                    {
                        isAvailable === null ?
                        <ActivityIndicator /> :
                        (
                            isAvailable === false ?
                            <Ban color={colors.text} size={20} /> :
                            <RotateCcw color={colors.text} size={20} />
                        )
                    }
                    <CustomText className="text-lg">Recommencer</CustomText>
                </ButtonDropdown>                
            }
        </View>
    )
}