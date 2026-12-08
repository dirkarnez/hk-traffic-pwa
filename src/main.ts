// import './style.css'
// import typescriptLogo from './typescript.svg'
// import viteLogo from '/vite.svg'
// import { setupCounter } from './counter.ts'

interface ETAReportDOM {
  detailsElement: HTMLDetailsElement,
  summaryElement: HTMLElement,
  orderListElement: HTMLOListElement
}

interface ETAReport {
    routeName: string
    // destination: string
    // waitingAt: string
    vehicles: Vehicle[],
    dom: ETAReportDOM,
    otherPlatforms: OtherPlatform[]
    // lastUpdate: Date
}

interface Vehicle {
    company: string,
    eta: Date,
    dataTime: Date
}

function minutesDiff(date1: Date, date2: Date) {
  // Get the time in milliseconds for both dates
  const time1 = date1.getTime();
  const time2 = date2.getTime();


  // Calculate the difference in milliseconds
  const diffInMilliseconds = Math.abs(time2 - time1); // Use Math.abs for a positive result

  const diffInSeconds = Math.floor(diffInMilliseconds / 1000);

  // Calculate minutes (total seconds divided by 60, rounded down)
  // Use the modulo operator (%) to get the remainder when dividing total seconds by 60
  const minutes = Math.floor(diffInSeconds / 60);

  // Calculate remaining seconds (total seconds modulo 60)
  const seconds = diffInSeconds % 60;

  return { minutes, seconds };
}

const fetchJSON = (url: string) => fetch(url, {
  method: 'GET',
  cache: "no-cache"
}).then(resp => resp.json());


interface Adapter {
  filter(jsonObject: any): boolean
  deserialize(jsonObject: any): Vehicle
}

class KMBAdapter implements Adapter {
  private kmbDestTC: string | null;

  constructor(kmbDestTC: string | null) {
    this.kmbDestTC = kmbDestTC;
  }
  
  filter(jsonObject: any): boolean {
    return !!jsonObject["eta"] && (this.kmbDestTC == null || jsonObject["dest_tc"] == this.kmbDestTC)
  }

  deserialize(jsonObject: any): Vehicle {
    const vehicle: Vehicle = {
      company: "KMB",
      eta: new Date(Date.parse(jsonObject["eta"])),
      dataTime: new Date(Date.parse(jsonObject["data_timestamp"])),
    };
    return vehicle;
  }
}

class CitybusAdapter implements Adapter {
  private citybusDestTC: string | null;

  constructor(citybusDestTC: string | null) {
    this.citybusDestTC = citybusDestTC;
  }
  
  filter(jsonObject: any): boolean {
    return !!jsonObject["eta"] && (this.citybusDestTC == null || jsonObject["dest_tc"] == this.citybusDestTC)
  }

  deserialize(jsonObject: any): Vehicle {
    const vehicle: Vehicle = {
      company: "Citybus",
      eta: new Date(Date.parse(jsonObject["eta"])),
      dataTime: new Date(Date.parse(jsonObject["data_timestamp"])),
    };
    return vehicle;
  }
}

const fetchVehicleJSON = (url: string, adapter: Adapter): Promise<Vehicle[]> => fetchJSON(url).then(json => {
  return json.data
  .filter((item: any) => adapter.filter(item))
  .map((item: any) => adapter.deserialize(item));
});


const fetchRoute = (kmbURLs: string[] | null, kmbDestTC: string | null, citybusURLs: string[] | null, citybusDestTC: string | null) => {
  return Promise.all([
    Array.isArray(kmbURLs) ? Promise.all(kmbURLs.map(kmbURL => fetchVehicleJSON(kmbURL, new KMBAdapter(kmbDestTC)))) : Promise.resolve(null),
    Array.isArray(citybusURLs) ? Promise.all(citybusURLs.map(citybusURL => fetchVehicleJSON(citybusURL, new CitybusAdapter(citybusDestTC)))) : Promise.resolve(null),
  ])
  .then(companiesJSON => {
    return companiesJSON
    .filter(company => !!company)
    .reduce((p: Vehicle[], companyVehicles: Vehicle[][]) => {
      return [
        ...p,
        ...companyVehicles.reduce((q: Vehicle[], vehicles: Vehicle[]) => {
          return [
            ...q,
            ...vehicles
          ]
        }, [])
      ];
    }, []);

    // .reduce((p: Vehicle[], c: Vehicle[]) => {
    //   return [...p, ...c];
    // }, []);
  })
  // .then(list => {
  //   list
  //   .sort((a: Vehicle, b: Vehicle) => a.eta.getTime() - b.eta.getTime())
  //   .forEach((vehicle: Vehicle) => {
  //     const duration = minutesDiff(vehicle.eta, vehicle.dataTime);
  //     console.log();
  //   });
  // });
}

interface OtherPlatform {
  url: string,
  name: string
}

interface Route {
  name: string,
  kmbURL: string[] | null,
  citybusURL: string[] | null,
  kmbDestTC: string | null,
  citybusDestTC: string | null,
  otherPlatforms: OtherPlatform[]
}

const myRoutes: Route[] = [
  {
    name: "116 - 紅磡 -> 德愛",
    kmbURL: ["https://data.etabus.gov.hk/v1/transport/kmb/eta/11B2034DDF30617A/116/1"],
    kmbDestTC: "慈雲山(中)",
    citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/001475/116"],
    citybusDestTC: "慈雲山(中)",
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/116-1-quarry-bay-(yau-man-street)-tsz-wan-shan-(central)/001475%2C12"
      }
    ]
  },
  {
    name: "116 - 德愛 -> 紅磡",
    kmbURL: ["https://data.etabus.gov.hk/v1/transport/kmb/eta/A4C9136D18013389/116/1"],
    kmbDestTC: "鰂魚涌(祐民街)",
    citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/001703/116"],
    citybusDestTC: "鰂魚涌",
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/116-1-tsz-wan-shan-(central)-quarry-bay-(yau-man-street)/001703%2C3"
      }
    ]
  },
  {
    name: "272S - 鑽石山 -> 科技園",
    kmbURL: [ "https://data.etabus.gov.hk/v1/transport/kmb/eta/D7132C4D6287B688/272S/1" ],
    kmbDestTC: "香港科學園",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/272s-1-diamond-hill-station-hong-kong-science-park/D7132C4D6287B688%2C0"
      }
    ]
  },
  {
    name: "272S - 科技園 -> 鑽石山",
    kmbURL: [ "https://data.etabus.gov.hk/v1/transport/kmb/eta/9C6800DD6E0CD683/272S/1" ],
    kmbDestTC: "鑽石山站",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/272s-1-hong-kong-science-park-diamond-hill-station/9C6800DD6E0CD683%2C0"
      }
    ]
  },
  {    
    name: "3D - 德愛 -> 九龍灣",
    kmbURL: [
      "https://data.etabus.gov.hk/v1/transport/kmb/eta/A4C9136D18013389/3D/1",
      "https://data.etabus.gov.hk/v1/transport/kmb/eta/A4C9136D18013389/3D/3"
    ],
    kmbDestTC: "觀塘(裕民坊)",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/3d-1-tsz-wan-shan-(central)-kwun-tong-(yue-man-square)/A4C9136D18013389%2C3"
      },
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/3d-3-ching-hong-house-kwun-tong-(yue-man-square)/A4C9136D18013389%2C1"
      }
    ]
  },
  {
    name: "38 - 黃大仙轉車站 -> 葵盛(東)",
    kmbURL: [ "https://data.etabus.gov.hk/v1/transport/kmb/eta/62A1C8EFAC876BDB/38/1" ],
    kmbDestTC: "葵盛(東)",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/38-1-ping-tin-kwai-shing-(east)/62A1C8EFAC876BDB%2C16"
      }
    ]
  },
  {
    name: "38 - 葵盛西邨 (KW248) -> 黃大仙轉車站-沙田坳道 (WT209)",
    kmbURL: [ "https://data.etabus.gov.hk/v1/transport/kmb/eta/3350CE851FCC56A3/38/1" ],
    kmbDestTC: "平田",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/38-1-kwai-shing-(east)-ping-tin/2658CCFAB79763B6%2C12"
      }
    ]
  },
  {
    name: "38 - 葵涌屏麗徑 (KW405) -> 黃大仙轉車站-沙田坳道 (WT209)",
    kmbURL: [ "https://data.etabus.gov.hk/v1/transport/kmb/eta/2658CCFAB79763B6/38/1" ],
    kmbDestTC: "平田",
    citybusURL: null,
    citybusDestTC: null,
    otherPlatforms: [
      {
        name: "hkbus.app",
        url: "https://hkbus.app/zh/route/38-1-kwai-shing-(east)-ping-tin/2658CCFAB79763B6%2C12"
      }
    ]
  },
  
  // {
  //   name: "793 - 新蒲崗 Mikiki -> 將軍澳 先進製造業中心, 駿光街",
  //   kmbURL: null,
  //   kmbDestTC: null,
  //   citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/001573/793"],
  //   citybusDestTC: "將軍澳工業邨",
  //   otherPlatforms: [
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/793-1-so-uk-tseung-kwan-o-industrial-estate/001573%2C19"
  //     }
  //   ]
  // },
  // {
  //   name: "793 - 調景嶺 -> 將軍澳 先進製造業中心, 駿光街",
  //   kmbURL: null,
  //   kmbDestTC: null,
  //   citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/002917/793" ],
  //   citybusDestTC: null,
  //   otherPlatforms: [
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/793-1-so-uk-tseung-kwan-o-industrial-estate/002917%2C26"
  //     }
  //   ]
  // },
  // {
  //   name: "796X - 調景嶺 -> 將軍澳 先進製造業中心, 駿光街",
  //   kmbURL: null,
  //   kmbDestTC: null,
  //   citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/002917/796X"],
  //   citybusDestTC: "將軍澳工業邨",
  //   otherPlatforms: [
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/796x-2-tsim-sha-tsui-east-tseung-kwan-o-industrial-estate"
  //     }
  //   ]
  // },
  // {
  //   name: "796X - 將軍澳 先進製造業中心, 駿光街 -> HH",
  //   kmbURL: null,
  //   kmbDestTC: null,
  //   citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/002927/796X"],
  //   citybusDestTC: null,
  //   otherPlatforms: [
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/796x-1-tseung-kwan-o-industrial-estate-tsim-sha-tsui-east/002927%2C4"
  //     },
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/796x-1-tseung-kwan-o-industrial-estate-%EF%BC%8F-tseung-kwan-o-station-tsim-sha-tsui-east/002927%2C4"
  //     }
  //   ]
  // },
  // {
  //   name: "796X - 將軍澳 日出康城領都, 環保大道 -> HH",
  //   kmbURL: null,
  //   kmbDestTC: null,
  //   citybusURL: ["https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/002928/796X"],
  //   citybusDestTC: null,
  //   otherPlatforms: [
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/796x-1-tseung-kwan-o-industrial-estate-tsim-sha-tsui-east/002928%2C5"
  //     },
  //     {
  //       name: "hkbus.app",
  //       url: "https://hkbus.app/zh/route/796x-1-tseung-kwan-o-industrial-estate-%EF%BC%8F-tseung-kwan-o-station-tsim-sha-tsui-east/002928%2C5"
  //     }
  //   ]
  // }
];

((container: HTMLDivElement | null) => {
  if (!container) {
    return;
  }

  // https://hkbus.app/zh/route/37m-2-wong-tai-sin-public-light-bus-(scheduled)-service-terminus-tsz-man-estate(circular)/20001045%2C6

  Promise
    .all(myRoutes.map(myRoute => {
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      details.open = true;
      summary.innerHTML = `<div style="display: contents">${myRoute.name} ${[...(Array.isArray(myRoute.kmbURL) ? myRoute.kmbURL : []), ...(Array.isArray(myRoute.citybusURL) ? myRoute.citybusURL : [])].map((url, i) => `<a href="${url}" target="_blank">API #${i}</a>`).join("&nbsp;")} ${myRoute.otherPlatforms.map(({url, name}) => `<a href="${url}" target="_blank">${name}</a>`).join("&nbsp;")}</div>`;
      const ol = document.createElement("ol");
      details.appendChild(ol);
      details.appendChild(summary);
      container.appendChild(details);
      return fetchRoute(myRoute.kmbURL, myRoute.kmbDestTC, myRoute.citybusURL, myRoute.citybusDestTC)
        .then((vehicles): ETAReport => ({
          routeName: myRoute.name, 
          vehicles: vehicles, 
          dom: { 
            detailsElement: details, 
            summaryElement: summary, 
            orderListElement: ol
          },
          otherPlatforms: myRoute.otherPlatforms
        }));
    }))
    .then((etaReportArray: ETAReport[]) => {
      etaReportArray.forEach((etaReport: ETAReport) => {
          [...new Set(
            etaReport.vehicles
              .sort((a: Vehicle, b: Vehicle) => {
                return a.eta.getTime() - b.eta.getTime();
              })
              .map((routeVehicle: Vehicle) => {
                const duration = minutesDiff(routeVehicle.eta, routeVehicle.dataTime);
                return `[${duration.minutes} mins ${duration.seconds} secs] ${routeVehicle.company}`;
              })
          )].forEach((str: string) => {
            const li = document.createElement("li");
            li.innerText = str;
            etaReport.dom.orderListElement.appendChild(li);
          });
        });
    });
})(document.querySelector<HTMLDivElement>('#app'));

