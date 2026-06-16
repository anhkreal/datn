"use client";



import { useEffect, useState } from "react";

import {

  fetchPublicHomepage,

  mapPublicStatsToDisplay,

} from "@/lib/api/publicHomepage";

import type {

  HomeStatItem,

  PublicHomepageHighlight,

  PublicHomepageSemester,

} from "@/lib/api/publicHomepage.types";



interface PublicHomepageState {

  stats: HomeStatItem[];

  semester: PublicHomepageSemester | null;

  highlights: PublicHomepageHighlight[];

  isLoading: boolean;

  /** true when API failed or stats unavailable — do not show placeholder numbers as real data */

  statsUnavailable: boolean;

}



const INITIAL_STATE: PublicHomepageState = {

  stats: [],

  semester: null,

  highlights: [],

  isLoading: true,

  statsUnavailable: true,

};



let cachedState: PublicHomepageState | null = null;



export function usePublicHomepage(): PublicHomepageState {

  const [state, setState] = useState<PublicHomepageState>(

    cachedState ?? INITIAL_STATE,

  );



  useEffect(() => {

    if (cachedState) return;



    let active = true;



    fetchPublicHomepage()

      .then((data) => {

        if (!active) return;

        const nextState: PublicHomepageState = {

          stats: mapPublicStatsToDisplay(data.stats),

          semester: data.current_semester,

          highlights: data.highlights,

          isLoading: false,

          statsUnavailable: !data.stats,

        };

        cachedState = nextState;

        setState(nextState);

      })

      .catch(() => {

        if (!active) return;

        const fallbackState: PublicHomepageState = {

          stats: [],

          semester: null,

          highlights: [],

          isLoading: false,

          statsUnavailable: true,

        };

        setState(fallbackState);

      });



    return () => {

      active = false;

    };

  }, []);



  return state;

}

